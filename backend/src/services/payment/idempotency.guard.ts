import { logger } from '../../utils/logger';

/** Minimal Redis surface the guard needs (satisfied by ioredis). */
export interface RedisLike {
  set(key: string, value: string, mode: 'EX', ttl: number, nx: 'NX'): Promise<'OK' | null>;
  del(key: string): Promise<number>;
}

/**
 * Prevents duplicate/concurrent processing of a payment callback for the same
 * transaction reference. Uses an atomic Redis `SET key val EX ttl NX`; if Redis
 * is unavailable (dev/test), falls back to an in-process map so the guard still
 * functions within a single instance.
 */
export class IdempotencyGuard {
  private readonly memory = new Map<string, number>(); // key -> expiry epoch ms

  constructor(
    private readonly redis: RedisLike | null,
    private readonly ttlSeconds: number
  ) {}

  private prefix(reference: string): string {
    return `idempotency:payment:${reference}`;
  }

  /** Returns true if the lock was acquired (first/only holder), false if already held. */
  async acquire(reference: string): Promise<boolean> {
    const key = this.prefix(reference);
    if (this.redis) {
      try {
        const res = await this.redis.set(key, '1', 'EX', this.ttlSeconds, 'NX');
        return res === 'OK';
      } catch (err) {
        logger.warn('Idempotency guard: Redis unavailable, using in-memory fallback', err);
      }
    }
    return this.acquireMemory(key);
  }

  /** Release a lock (called when processing fails, so a legit retry can proceed). */
  async release(reference: string): Promise<void> {
    const key = this.prefix(reference);
    if (this.redis) {
      try {
        await this.redis.del(key);
        return;
      } catch {
        /* fall through to memory */
      }
    }
    this.memory.delete(key);
  }

  private acquireMemory(key: string): boolean {
    const now = Date.now();
    const existing = this.memory.get(key);
    if (existing && existing > now) return false;
    this.memory.set(key, now + this.ttlSeconds * 1000);
    return true;
  }
}
