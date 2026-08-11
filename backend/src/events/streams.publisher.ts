/**
 * Redis Streams publisher.
 *
 * Publishes lightweight event messages so AI microservices can consume them
 * asynchronously via XREADGROUP — heavy AI work never blocks an HTTP response.
 *
 * Stream names:
 *   stream:ai:recommendations  – user_id of a just-confirmed order
 *   stream:ai:forecasting       – product_id of an item in a just-confirmed order
 *   stream:ai:indexing          – product_id + action (upsert | delete)
 *
 * Failure policy: publishing is always best-effort. If Redis is unavailable
 * the HTTP response still succeeds; the AI cache simply won't be refreshed
 * until the next request hits the service directly.
 */
import { getRedis } from '../config/redis';
import { logger } from '../utils/logger';

export const STREAMS = {
  recommendations: 'stream:ai:recommendations',
  forecasting: 'stream:ai:forecasting',
  indexing: 'stream:ai:indexing',
} as const;

async function publish(stream: string, fields: Record<string, string>): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  const args = Object.entries(fields).flat();
  try {
    await redis.xadd(stream, '*', ...args);
  } catch (err) {
    logger.warn(`[streams] Failed to publish to ${stream}: ${(err as Error).message}`);
  }
}

/**
 * Fired when an order is confirmed.
 * Triggers a recommendation cache refresh + forecasting recomputation.
 */
export async function publishOrderConfirmed(
  userId: string,
  productIds: string[]
): Promise<void> {
  await publish(STREAMS.recommendations, { user_id: userId });
  const unique = [...new Set(productIds)];
  await Promise.all(
    unique.map((pid) => publish(STREAMS.forecasting, { product_id: pid }))
  );
}

/**
 * Fired when a product is created or updated.
 * Triggers re-indexing in the RAG vector store.
 */
export async function publishProductIndexed(
  productId: string,
  action: 'upsert' | 'delete' = 'upsert'
): Promise<void> {
  await publish(STREAMS.indexing, { product_id: productId, action });
}
