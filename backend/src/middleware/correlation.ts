/**
 * Correlation ID middleware.
 *
 * Attaches a unique X-Request-ID to every inbound request so that a single
 * trace can be followed across the Express backend and all downstream AI
 * microservices.
 *
 * Behaviour:
 *  - If the request already carries an X-Request-ID header (e.g. from a
 *    load-balancer or a test client), that value is reused.
 *  - Otherwise a new UUID v4 is generated.
 *  - The ID is written back on the response header so callers can reference it
 *    when reporting issues.
 *  - `req.requestId` is set so controllers and the logger can access it without
 *    re-reading the header.
 *  - The ID is bound into `correlationStorage` (AsyncLocalStorage) so the
 *    axios AI client interceptor can forward it as X-Request-ID automatically.
 */
import { randomUUID } from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { correlationStorage } from '../services/ai/ai.service';

export function correlationMiddleware(req: Request, res: Response, next: NextFunction): void {
  const existing = req.headers['x-request-id'];
  const id =
    typeof existing === 'string' && existing.length > 0
      ? existing
      : randomUUID();

  // Make it available on the request object for controllers / logger.
  req.requestId = id;

  // Echo it back so clients can correlate their own logs.
  res.setHeader('X-Request-ID', id);

  // Bind into AsyncLocalStorage so the AI axios client propagates it automatically.
  correlationStorage.run(id, next);
}
