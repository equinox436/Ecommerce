/**
 * Authentication & authorisation middleware.
 *
 * Passport strategy configuration has been moved to `src/config/passport.ts`
 * so it lives in the infrastructure-setup layer.  `configurePassport` is
 * re-exported here for backward compatibility with existing imports.
 */
import passport from 'passport';
import { Request, Response, NextFunction } from 'express';

// Re-export so callers that do `import { configurePassport } from '../middleware/auth'`
// continue to work without any changes.
export { configurePassport } from '../config/passport';

export const authenticate = passport.authenticate('jwt', { session: false });

/**
 * Populates req.user if a valid token is present, but never rejects the request.
 * Used on public routes that personalise behaviour for signed-in users
 * (e.g. recording product views for recommendations).
 */
export function optionalAuthenticate(req: Request, _res: Response, next: NextFunction): void {
  passport.authenticate('jwt', { session: false }, (_err: unknown, user: Express.User | false) => {
    if (user) req.user = user;
    next();
  })(req, _res, next);
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (req.user?.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required' });
    return;
  }
  next();
}
