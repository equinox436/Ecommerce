import { PaymentGateway } from '../../types';

export interface InitiateParams {
  /** Amount in NPR paisa (integer). Providers convert to the gateway's unit. */
  amountPaisa: number;
  orderId: string;
  productName: string;
  /** Our transaction reference (stored as Payment.gatewayRef when known up front). */
  referenceId: string;
  customer?: { name?: string; email?: string };
}

export interface InitiateResult {
  /** The reference to persist and later look the transaction up by. */
  reference: string;
  /** A URL to redirect the user to (Khalti), if applicable. */
  redirectUrl?: string;
  /** Form fields + action URL for gateways that use a POST form (eSewa). */
  form?: { action: string; fields: Record<string, string> };
  raw: unknown;
}

/** Result of parsing a raw gateway callback into a reference + decoded payload. */
export interface ParsedCallback {
  reference: string;
  payload: Record<string, unknown>;
}

export type VerifyFailureReason =
  | 'INVALID_SIGNATURE'
  | 'AMOUNT_MISMATCH'
  | 'NOT_COMPLETED'
  | 'GATEWAY_ERROR';

export interface VerifyResult {
  success: boolean;
  reason?: VerifyFailureReason;
  gatewayTransactionId?: string;
  amountPaisa?: number;
  raw: unknown;
}

export interface RefundResult {
  success: boolean;
  refundRef?: string;
  reason?: string;
  raw: unknown;
}

/**
 * Gateway-agnostic payment provider. `PaymentController`/`PaymentService` depend
 * only on this interface, so adding a gateway means adding an implementation.
 */
export interface IPaymentProvider {
  readonly gateway: PaymentGateway;

  /** Begin a payment; returns redirect/form details for the client. */
  initiatePayment(params: InitiateParams): Promise<InitiateResult>;

  /** Extract the transaction reference + decoded payload from a raw callback body. */
  parseCallback(body: Record<string, unknown>): ParsedCallback;

  /**
   * Verify a transaction. For eSewa this validates the HMAC signature locally;
   * for Khalti this performs a server-to-server lookup. `expectedAmountPaisa`
   * is the amount we expect to have been charged.
   */
  verifyPayment(
    reference: string,
    expectedAmountPaisa: number,
    payload: Record<string, unknown>
  ): Promise<VerifyResult>;

  /** Refund a previously-paid transaction. */
  refundPayment(reference: string, amountPaisa: number): Promise<RefundResult>;
}
