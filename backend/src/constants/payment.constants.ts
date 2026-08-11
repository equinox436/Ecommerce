/** Idempotency key TTL in seconds (5 minutes). */
export const PAYMENT_IDEMPOTENCY_TTL = 300;

/** Redis key prefix for payment idempotency locks. */
export const PAYMENT_IDEMPOTENCY_PREFIX = 'idempotency:payment:';

/** Supported Nepal payment gateways. */
export const SUPPORTED_GATEWAYS = ['esewa', 'khalti'] as const;
