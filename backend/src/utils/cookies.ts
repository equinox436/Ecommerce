import crypto from 'crypto';
import { Response } from 'express';
import { config } from '../config';

export const ACCESS_COOKIE = 'access_token';
export const REFRESH_COOKIE = 'refresh_token';
export const CSRF_COOKIE = 'csrf_token';

// The refresh cookie is scoped to the auth router so it is only ever sent to
// /api/v1/auth/* (refresh, logout) and not attached to every API call.
const REFRESH_COOKIE_PATH = '/api/v1/auth';

/** Parse a JWT-style duration ("7d", "30d", "15m", "3600s") into milliseconds. */
export function parseDurationMs(value: string): number {
  const match = /^(\d+)\s*(ms|s|m|h|d)?$/.exec(value.trim());
  if (!match) return 0;
  const n = Number(match[1]);
  switch (match[2]) {
    case 'ms':
      return n;
    case 's':
      return n * 1000;
    case 'm':
      return n * 60_000;
    case 'h':
      return n * 3_600_000;
    case 'd':
    case undefined:
      return n * 86_400_000;
    default:
      return n;
  }
}

/** SHA-256 hash for refresh tokens. Tokens are high-entropy JWTs, so a fast
 *  cryptographic hash is sufficient (and avoids bcrypt's 72-byte input limit). */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/** Constant-time string comparison to avoid timing leaks on CSRF/token checks. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

interface AuthCookieOptions {
  accessToken: string;
  refreshToken: string;
}

/** Set the httpOnly auth cookies plus the readable CSRF token cookie, and
 *  return the CSRF token value so the caller can include it in the response. */
export function setAuthCookies(res: Response, { accessToken, refreshToken }: AuthCookieOptions): string {
  const base = {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    domain: config.cookie.domain,
  } as const;

  res.cookie(ACCESS_COOKIE, accessToken, {
    ...base,
    path: '/',
    maxAge: parseDurationMs(config.jwt.expiresIn),
  });

  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...base,
    path: REFRESH_COOKIE_PATH,
    maxAge: parseDurationMs(config.jwt.refreshExpiresIn),
  });

  const csrfToken = crypto.randomBytes(32).toString('hex');
  // CSRF cookie is intentionally readable by JS (double-submit pattern): the
  // SPA echoes it back in the X-CSRF-Token header on mutating requests.
  res.cookie(CSRF_COOKIE, csrfToken, {
    httpOnly: false,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    domain: config.cookie.domain,
    path: '/',
    maxAge: parseDurationMs(config.jwt.refreshExpiresIn),
  });

  return csrfToken;
}

export function clearAuthCookies(res: Response): void {
  const base = {
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    domain: config.cookie.domain,
  } as const;
  res.clearCookie(ACCESS_COOKIE, { ...base, httpOnly: true, path: '/' });
  res.clearCookie(REFRESH_COOKIE, { ...base, httpOnly: true, path: REFRESH_COOKIE_PATH });
  res.clearCookie(CSRF_COOKIE, { ...base, httpOnly: false, path: '/' });
}
