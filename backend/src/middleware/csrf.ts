import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { CSRF_COOKIE, safeEqual } from '../utils/cookies';

// Endpoints that cannot present a CSRF token:
// - login/register establish a brand-new session (no prior CSRF cookie).
// - payment gateway callbacks are POSTed by external providers (eSewa/Khalti),
//   which cannot send our CSRF token. These are secured instead by signature /
//   server-to-server verification + idempotency inside the PaymentService.
const EXEMPT_PATHS = new Set([
  '/auth/login',
  '/auth/register',
  '/payments/khalti/callback',
  '/payments/esewa/callback',
]);

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Double-submit-cookie CSRF guard. For mutating requests the client must echo
 * the readable `csrf_token` cookie in the `X-CSRF-Token` header; the two must
 * match. This protects the httpOnly auth cookies, which a cross-site attacker
 * can cause the browser to send but cannot read.
 */
export function csrfProtection(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) return next();
  // req.path here is relative to the router mount (/api/v1), e.g. "/auth/login".
  if (EXEMPT_PATHS.has(req.path)) return next();

  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken || !safeEqual(String(cookieToken), String(headerToken))) {
    return next(new AppError(403, 'Invalid or missing CSRF token'));
  }

  next();
}
