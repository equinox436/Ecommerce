import { logger } from './logger';

/**
 * Structured audit logging for security-sensitive events (payments).
 * Emits a single structured log line; callers also persist an event on the
 * Payment document for a durable, queryable trail.
 */
export function auditLog(event: string, detail: Record<string, unknown> = {}): void {
  logger.info(`[AUDIT] ${event}`, JSON.stringify(detail));
}
