import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import { config } from './config';
import { configurePassport } from './config/passport';
import { correlationMiddleware } from './middleware/correlation';
import { csrfProtection } from './middleware/csrf';
import routes from './routes';
import { errorHandler } from './utils/errors';

/**
 * Build the Express app without binding a port or connecting to data stores.
 * `index.ts` wires up infrastructure and listens; tests import this directly.
 */
export function createApp(): Express {
  configurePassport();

  const app = express();
  // Trust the reverse proxy so `req.ip` reflects the client.
  app.set('trust proxy', 1);

  // ── Security headers ─────────────────────────────────────────────────────
  app.use(helmet());

  // ── CORS ─────────────────────────────────────────────────────────────────
  // Accept a comma-separated list of origins so staging / production can be
  // configured without a code change (e.g. CORS_ORIGIN=https://shop.example.com).
  const allowedOrigins = config.corsOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.use(cors({ origin: allowedOrigins, credentials: true }));

  // ── Correlation ID ───────────────────────────────────────────────────────
  // Must run before any logging or downstream calls so req.requestId is set.
  app.use(correlationMiddleware);

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(passport.initialize());

  // Versioned API surface. Order matters: CSRF, then routes.
  app.use('/api/v1', csrfProtection, routes);

  app.use(errorHandler);

  return app;
}
