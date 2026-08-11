import crypto from 'crypto';
import {
  IPaymentProvider,
  InitiateParams,
  InitiateResult,
  ParsedCallback,
  VerifyResult,
  RefundResult,
} from './IPaymentProvider';
import { PaymentGateway } from '../../types';
import { fromPaisa, paisaToRupeeString } from '../../utils/currency';

export interface ESewaConfig {
  merchantCode: string;
  secretKey: string;
  baseUrl: string;
  successUrl: string;
  failureUrl: string;
}

const SIGNED_FIELDS = 'total_amount,transaction_uuid,product_code';

/**
 * eSewa ePay v2 provider. eSewa amounts are in **rupees**, so paisa are
 * converted at this boundary. Verification is a local HMAC-SHA256 check over
 * the gateway-signed fields — no network call required.
 */
export class ESewaProvider implements IPaymentProvider {
  readonly gateway: PaymentGateway = 'esewa';

  constructor(private readonly config: ESewaConfig) {}

  /** base64(HMAC_SHA256(message, secret)) — eSewa's signature scheme. */
  private sign(message: string): string {
    return crypto.createHmac('sha256', this.config.secretKey).update(message).digest('base64');
  }

  async initiatePayment(params: InitiateParams): Promise<InitiateResult> {
    const totalAmount = paisaToRupeeString(params.amountPaisa); // rupees, e.g. "150.75"
    const message = `total_amount=${totalAmount},transaction_uuid=${params.referenceId},product_code=${this.config.merchantCode}`;
    const signature = this.sign(message);

    const fields: Record<string, string> = {
      amount: totalAmount,
      tax_amount: '0',
      total_amount: totalAmount,
      transaction_uuid: params.referenceId,
      product_code: this.config.merchantCode,
      product_service_charge: '0',
      product_delivery_charge: '0',
      success_url: this.config.successUrl,
      failure_url: this.config.failureUrl,
      signed_field_names: SIGNED_FIELDS,
      signature,
    };

    return {
      reference: params.referenceId,
      form: { action: `${this.config.baseUrl}/api/epay/main/v2/form`, fields },
      raw: fields,
    };
  }

  parseCallback(body: Record<string, unknown>): ParsedCallback {
    // eSewa returns a base64-encoded JSON `data` field; tolerate a decoded body too.
    let payload: Record<string, unknown> = body;
    if (typeof body.data === 'string') {
      payload = JSON.parse(Buffer.from(body.data, 'base64').toString('utf-8'));
    }
    return { reference: String(payload.transaction_uuid ?? ''), payload };
  }

  async verifyPayment(
    _reference: string,
    expectedAmountPaisa: number,
    payload: Record<string, unknown>
  ): Promise<VerifyResult> {
    const signedNames = String(payload.signed_field_names ?? SIGNED_FIELDS).split(',');
    // Rebuild the signature over the exact values eSewa signed.
    const message = signedNames.map((name) => `${name}=${payload[name.trim()]}`).join(',');
    const expectedSig = this.sign(message);

    if (expectedSig !== payload.signature) {
      return { success: false, reason: 'INVALID_SIGNATURE', raw: payload };
    }
    if (String(payload.status).toUpperCase() !== 'COMPLETE') {
      return { success: false, reason: 'NOT_COMPLETED', raw: payload };
    }

    const paidRupees = parseFloat(String(payload.total_amount).replace(/,/g, ''));
    if (Math.abs(paidRupees - fromPaisa(expectedAmountPaisa)) > 0.001) {
      return { success: false, reason: 'AMOUNT_MISMATCH', raw: payload };
    }

    return {
      success: true,
      gatewayTransactionId: String(payload.transaction_code ?? ''),
      amountPaisa: expectedAmountPaisa,
      raw: payload,
    };
  }

  async refundPayment(reference: string, _amountPaisa: number): Promise<RefundResult> {
    // eSewa ePay v2 has no public programmatic refund endpoint — refunds are
    // processed via the merchant dashboard. We record the intent for manual
    // reconciliation. Wire a real endpoint here if/when available.
    return {
      success: true,
      refundRef: `esewa-manual-${reference}`,
      reason: 'MANUAL_RECONCILIATION_REQUIRED',
      raw: { note: 'eSewa refunds are processed out-of-band via the merchant dashboard.' },
    };
  }
}
