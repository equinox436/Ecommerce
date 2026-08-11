import crypto from 'crypto';
import { Order, Payment } from '../../models';
import { AppError } from '../../utils/errors';
import { auditLog } from '../../utils/audit';
import { PaymentGateway } from '../../types';
import { IPaymentProvider } from './IPaymentProvider';
import { IdempotencyGuard } from './idempotency.guard';

export interface PaymentServiceDeps {
  providers: Partial<Record<PaymentGateway, IPaymentProvider>>;
  guard: IdempotencyGuard;
}

export interface InitiateOutcome {
  paymentId: string;
  gateway: PaymentGateway;
  reference: string;
  redirectUrl?: string;
  form?: { action: string; fields: Record<string, string> };
}

export interface CallbackOutcome {
  status: string;
  duplicate: boolean;
  paymentId?: string;
}

export class PaymentService {
  constructor(private readonly deps: PaymentServiceDeps) {}

  private provider(gateway: PaymentGateway): IPaymentProvider {
    const p = this.deps.providers[gateway];
    if (!p) throw new AppError(400, `UNSUPPORTED_GATEWAY: ${gateway}`);
    return p;
  }

  /** Begin a payment for an order the user owns. */
  async initiate(orderId: string, gateway: PaymentGateway, userId: string): Promise<InitiateOutcome> {
    const order = await Order.findById(orderId);
    if (!order) throw new AppError(404, 'Order not found');
    if (order.user.toString() !== userId) throw new AppError(403, 'Access denied');
    if (order.paymentStatus === 'paid') throw new AppError(400, 'ORDER_ALREADY_PAID');

    const provider = this.provider(gateway);
    const referenceId = crypto.randomUUID();

    const payment = await Payment.create({
      order: order._id,
      user: order.user,
      gateway,
      amount: order.totalAmount,
      status: 'initiated',
      gatewayRef: referenceId,
      events: [{ type: 'initiated', at: new Date(), detail: { gateway, amount: order.totalAmount } }],
      metadata: {},
    });

    const result = await provider.initiatePayment({
      amountPaisa: order.totalAmount,
      orderId: order.id,
      productName: `Order ${order.id}`,
      referenceId,
    });

    // Khalti's reference (pidx) is only known after initiation — persist it.
    if (result.reference && result.reference !== referenceId) {
      payment.gatewayRef = result.reference;
      await payment.save();
    }

    order.paymentStatus = 'initiated';
    order.paymentGateway = gateway;
    order.gatewayRef = payment.gatewayRef;
    await order.save();

    auditLog('payment.initiated', {
      paymentId: payment.id,
      orderId: order.id,
      gateway,
      reference: payment.gatewayRef,
      amount: order.totalAmount,
    });

    return {
      paymentId: payment.id,
      gateway,
      reference: payment.gatewayRef,
      redirectUrl: result.redirectUrl,
      form: result.form,
    };
  }

  /** Verify and apply a gateway callback. Idempotent and replay-safe. */
  async handleCallback(gateway: PaymentGateway, body: Record<string, unknown>): Promise<CallbackOutcome> {
    const provider = this.provider(gateway);
    const { reference, payload } = provider.parseCallback(body);
    if (!reference) throw new AppError(400, 'MISSING_REFERENCE');

    const payment = await Payment.findOne({ gatewayRef: reference });
    if (!payment) throw new AppError(404, 'Payment not found');

    // Already in a final state → treat as a no-op (replay/duplicate).
    if (payment.status === 'paid' || payment.status === 'refunded') {
      auditLog('payment.callback.duplicate', { reference, status: payment.status });
      return { status: payment.status, duplicate: true, paymentId: payment.id };
    }

    // Concurrent processing of the same reference → no-op.
    const acquired = await this.deps.guard.acquire(reference);
    if (!acquired) {
      auditLog('payment.callback.locked', { reference });
      return { status: payment.status, duplicate: true, paymentId: payment.id };
    }

    try {
      const result = await provider.verifyPayment(reference, payment.amount, payload);

      if (!result.success) {
        const reason = result.reason ?? 'PAYMENT_VERIFICATION_FAILED';
        // Trusted negative results (signature valid / S2S verified) mark the
        // payment failed; untrusted/transient ones (bad signature, gateway
        // error) leave it open for a legitimate retry.
        const markFailed = reason === 'NOT_COMPLETED' || reason === 'AMOUNT_MISMATCH';
        if (markFailed) {
          payment.status = 'failed';
          payment.events.push({ type: 'verify.failed', at: new Date(), detail: { reason } });
          payment.metadata = { ...payment.metadata, lastFailure: result.raw };
          await payment.save();
          await Order.findByIdAndUpdate(payment.order, { paymentStatus: 'failed' });
        }
        await this.deps.guard.release(reference);
        auditLog('payment.callback.failed', { reference, reason });
        const httpStatus = reason === 'INVALID_SIGNATURE' ? 401 : reason === 'GATEWAY_ERROR' ? 502 : 400;
        throw new AppError(httpStatus, reason);
      }

      // Success — mark paid and confirm the order.
      payment.status = 'paid';
      payment.paidAt = new Date();
      payment.gatewayTransactionId = result.gatewayTransactionId;
      payment.events.push({ type: 'verify.paid', at: new Date(), detail: { txnId: result.gatewayTransactionId } });
      payment.metadata = { ...payment.metadata, callback: payload };
      await payment.save();

      await Order.findByIdAndUpdate(payment.order, {
        paymentStatus: 'paid',
        paidAt: payment.paidAt,
        status: 'confirmed',
      });

      auditLog('payment.callback.paid', {
        reference,
        paymentId: payment.id,
        orderId: payment.order.toString(),
        txnId: result.gatewayTransactionId,
      });
      return { status: 'paid', duplicate: false, paymentId: payment.id };
    } catch (err) {
      // On unexpected errors, release the lock so a retry can succeed.
      if (!(err instanceof AppError)) {
        await this.deps.guard.release(reference);
      }
      throw err;
    }
  }

  /** Refund a paid order (admin-triggered). */
  async refund(orderId: string): Promise<{ status: string; refundRef?: string }> {
    const order = await Order.findById(orderId);
    if (!order) throw new AppError(404, 'Order not found');
    if (order.paymentStatus !== 'paid') throw new AppError(400, 'ORDER_NOT_PAID');

    const payment = await Payment.findOne({ order: order._id, status: 'paid' });
    if (!payment) throw new AppError(404, 'Paid payment not found for order');

    const provider = this.provider(payment.gateway);
    const result = await provider.refundPayment(payment.gatewayRef, payment.amount);

    if (!result.success) {
      payment.events.push({ type: 'refund.failed', at: new Date(), detail: { reason: result.reason } });
      await payment.save();
      auditLog('payment.refund.failed', { orderId: order.id, reason: result.reason });
      throw new AppError(502, 'REFUND_GATEWAY_ERROR');
    }

    payment.status = 'refunded';
    payment.refundedAt = new Date();
    payment.refundRef = result.refundRef;
    payment.events.push({ type: 'refund.success', at: new Date(), detail: { refundRef: result.refundRef } });
    await payment.save();

    order.paymentStatus = 'refunded';
    order.refundedAt = payment.refundedAt;
    order.refundRef = result.refundRef;
    order.status = 'cancelled';
    await order.save();

    auditLog('payment.refund.success', { orderId: order.id, paymentId: payment.id, refundRef: result.refundRef });
    return { status: 'refunded', refundRef: result.refundRef };
  }
}
