/**
 * Payment repository — all MongoDB queries for the Payment collection.
 */
import { Payment } from '../models';
import type { PaymentGateway } from '../types';

export class PaymentRepository {
  findByRef(gatewayRef: string) {
    return Payment.findOne({ gatewayRef });
  }

  findByOrder(orderId: unknown) {
    return Payment.findOne({ order: orderId, status: 'paid' });
  }

  create(data: {
    order: unknown;
    user: unknown;
    gateway: PaymentGateway;
    amount: number;
    status: string;
    gatewayRef: string;
    events: unknown[];
    metadata: Record<string, unknown>;
  }) {
    return Payment.create(data);
  }
}

export const paymentRepository = new PaymentRepository();
