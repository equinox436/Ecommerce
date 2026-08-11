import axios from 'axios';
import {
  IPaymentProvider,
  InitiateParams,
  InitiateResult,
  ParsedCallback,
  VerifyResult,
  RefundResult,
} from './IPaymentProvider';
import { PaymentGateway } from '../../types';

export interface KhaltiConfig {
  secretKey: string;
  baseUrl: string;
  returnUrl: string;
  websiteUrl: string;
}

/** Minimal HTTP surface so the provider can be tested without real network calls. */
export interface HttpClient {
  post(
    url: string,
    body: unknown,
    config?: { headers?: Record<string, string> }
  ): Promise<{ status: number; data: any }>;
}

const defaultHttp: HttpClient = {
  post: (url, body, config) =>
    axios.post(url, body, { ...config, timeout: 30_000, validateStatus: () => true }),
};

/**
 * Khalti ePayment provider. Khalti amounts are in **paisa** (matching our
 * internal unit). Verification is a server-to-server lookup against `pidx`.
 */
export class KhaltiProvider implements IPaymentProvider {
  readonly gateway: PaymentGateway = 'khalti';

  constructor(
    private readonly config: KhaltiConfig,
    private readonly http: HttpClient = defaultHttp
  ) {}

  private authHeaders(): Record<string, string> {
    return { Authorization: `Key ${this.config.secretKey}` };
  }

  async initiatePayment(params: InitiateParams): Promise<InitiateResult> {
    const res = await this.http.post(
      `${this.config.baseUrl}/api/v2/epayment/initiate/`,
      {
        return_url: this.config.returnUrl,
        website_url: this.config.websiteUrl,
        amount: params.amountPaisa, // paisa
        purchase_order_id: params.referenceId,
        purchase_order_name: params.productName,
        customer_info: params.customer,
      },
      { headers: this.authHeaders() }
    );

    if (res.status >= 400 || !res.data?.pidx) {
      throw new Error(`Khalti initiation failed: ${res.status} ${JSON.stringify(res.data)}`);
    }

    return {
      reference: res.data.pidx, // Khalti's reference is the pidx
      redirectUrl: res.data.payment_url,
      raw: res.data,
    };
  }

  parseCallback(body: Record<string, unknown>): ParsedCallback {
    // Khalti's return carries `pidx`; verification happens server-to-server.
    return { reference: String(body.pidx ?? ''), payload: body };
  }

  async verifyPayment(
    reference: string,
    expectedAmountPaisa: number
  ): Promise<VerifyResult> {
    let res: { status: number; data: any };
    try {
      res = await this.http.post(
        `${this.config.baseUrl}/api/v2/epayment/lookup/`,
        { pidx: reference },
        { headers: this.authHeaders() }
      );
    } catch (err) {
      return { success: false, reason: 'GATEWAY_ERROR', raw: { error: String(err) } };
    }

    if (res.status >= 400 || !res.data) {
      return { success: false, reason: 'GATEWAY_ERROR', raw: res.data };
    }
    if (res.data.status !== 'Completed') {
      return { success: false, reason: 'NOT_COMPLETED', raw: res.data };
    }
    if (Number(res.data.total_amount) !== expectedAmountPaisa) {
      return { success: false, reason: 'AMOUNT_MISMATCH', raw: res.data };
    }

    return {
      success: true,
      gatewayTransactionId: String(res.data.transaction_id ?? ''),
      amountPaisa: expectedAmountPaisa,
      raw: res.data,
    };
  }

  async refundPayment(reference: string, _amountPaisa: number): Promise<RefundResult> {
    // Khalti ePayment refunds are handled via the merchant dashboard rather than
    // a public API. Record the intent for manual reconciliation.
    return {
      success: true,
      refundRef: `khalti-manual-${reference}`,
      reason: 'MANUAL_RECONCILIATION_REQUIRED',
      raw: { note: 'Khalti refunds are processed out-of-band via the merchant dashboard.' },
    };
  }
}
