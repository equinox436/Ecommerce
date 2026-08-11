/**
 * Payment provider interface — moved here from services/payment/IPaymentProvider.ts.
 * The services/payment/ folder re-exports this for backward compat.
 */
export type {
  IPaymentProvider,
  InitiateParams,
  InitiateResult,
  ParsedCallback,
  VerifyResult,
  RefundResult,
  VerifyFailureReason,
} from '../services/payment/IPaymentProvider';
