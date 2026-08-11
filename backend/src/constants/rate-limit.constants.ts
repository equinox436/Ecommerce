/** Rate limit window: 15 minutes in milliseconds. */
export const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

/** Default max requests per window for auth routes (brute-force protection). */
export const DEFAULT_AUTH_LIMIT = 10;

/** Default max requests per window for general API routes. */
export const DEFAULT_API_LIMIT = 300;

/** Default max requests per window for AI routes (cost protection). */
export const DEFAULT_AI_LIMIT = 30;
