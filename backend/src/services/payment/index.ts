import { config } from '../../config';
import { getRedis } from '../../config/redis';
import { logger } from '../../utils/logger';
import { PaymentService } from './PaymentService';
import { IdempotencyGuard, RedisLike } from './idempotency.guard';
import { ESewaProvider } from './ESewaProvider';
import { KhaltiProvider } from './KhaltiProvider';

export * from './IPaymentProvider';
export { PaymentService } from './PaymentService';
export { IdempotencyGuard } from './idempotency.guard';
export { ESewaProvider } from './ESewaProvider';
export { KhaltiProvider } from './KhaltiProvider';

let instance: PaymentService | null = null;

/** Lazily build the production PaymentService (real providers + Redis-backed guard). */
export function getPaymentService(): PaymentService {
  if (instance) return instance;

  let redis: RedisLike | null = null;
  try {
    redis = getRedis() as unknown as RedisLike;
  } catch (err) {
    logger.warn('PaymentService: Redis unavailable; idempotency guard will use in-memory fallback', err);
  }

  const guard = new IdempotencyGuard(redis, config.payment.idempotencyTtl);

  instance = new PaymentService({
    providers: {
      esewa: new ESewaProvider(config.payment.esewa),
      khalti: new KhaltiProvider(config.payment.khalti),
    },
    guard,
  });

  return instance;
}
