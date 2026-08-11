/**
 * Redis cache abstraction.
 * All cache reads and writes must go through these helpers so that:
 *  - Redis availability is handled consistently (null-safe).
 *  - JSON serialisation/deserialisation is centralised.
 *  - TTL policies are enforced in one place.
 */
import { getRedis } from '../config/redis';
import { logger } from '../utils/logger';

export async function cacheGet<T>(key: string): Promise<T | null> {
  const redis = getRedis();
  if (!redis) return null;
  try {
    const raw = await redis.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (err) {
    logger.warn(`[cache] GET failed for key "${key}": ${(err as Error).message}`);
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds: number
): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  try {
    await redis.setex(key, ttlSeconds, JSON.stringify(value));
  } catch (err) {
    logger.warn(`[cache] SET failed for key "${key}": ${(err as Error).message}`);
    // Best-effort — never throw on cache write failure.
  }
}

export async function cacheDel(key: string): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  try {
    await redis.del(key);
  } catch (err) {
    logger.warn(`[cache] DEL failed for key "${key}": ${(err as Error).message}`);
  }
}
