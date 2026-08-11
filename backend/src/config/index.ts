import dotenv from 'dotenv';

dotenv.config();

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

// PAYMENT_MODE selects gateway credentials/endpoints. Unset defaults to
// 'sandbox' for DX; an explicitly invalid value refuses to start.
const paymentModeRaw = process.env.PAYMENT_MODE ?? 'sandbox';
if (paymentModeRaw !== 'sandbox' && paymentModeRaw !== 'production') {
  throw new Error(`PAYMENT_MODE must be "sandbox" or "production" (got "${paymentModeRaw}")`);
}
const paymentMode = paymentModeRaw as 'sandbox' | 'production';

// Sandbox endpoints and the well-known eSewa test merchant ("EPAYTEST").
const khaltiBaseUrl =
  process.env.KHALTI_BASE_URL ?? (paymentMode === 'production' ? 'https://khalti.com' : 'https://dev.khalti.com');
const esewaBaseUrl =
  process.env.ESEWA_BASE_URL ?? (paymentMode === 'production' ? 'https://epay.esewa.com.np' : 'https://rc-epay.esewa.com.np');

export const config = {
  env: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.BACKEND_PORT ?? '4000', 10),
  mongodbUri: required('MONGODB_URI'),
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  qdrant: {
    url: process.env.QDRANT_URL ?? 'http://localhost:6333',
    apiKey: process.env.QDRANT_API_KEY,
  },
  jwt: {
    secret: required('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
    refreshSecret: required('JWT_REFRESH_SECRET'),
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID ?? '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL ?? 'http://localhost:4000/api/v1/auth/google/callback',
  },
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  cookie: {
    // `domain` left undefined in dev so the cookie defaults to the request host.
    domain: process.env.COOKIE_DOMAIN || undefined,
    // `secure` must be true in production (HTTPS); configurable for local HTTPS testing.
    secure: (process.env.COOKIE_SECURE ?? (process.env.NODE_ENV === 'production' ? 'true' : 'false')) === 'true',
    // 'lax' works for same-site SPA↔API on localhost; use 'none' for cross-site (requires secure).
    sameSite: (process.env.COOKIE_SAMESITE ?? 'lax') as 'lax' | 'strict' | 'none',
  },
  rateLimits: {
    auth: parseInt(process.env.RATE_LIMIT_AUTH ?? '10', 10),
    api: parseInt(process.env.RATE_LIMIT_API ?? '300', 10),
    ai: parseInt(process.env.RATE_LIMIT_AI ?? '30', 10),
  },
  payment: {
    mode: paymentMode,
    // Seconds the idempotency lock for a transaction reference is held.
    idempotencyTtl: parseInt(process.env.PAYMENT_IDEMPOTENCY_TTL ?? '300', 10),
    khalti: {
      publicKey: process.env.KHALTI_PUBLIC_KEY ?? '',
      secretKey: process.env.KHALTI_SECRET_KEY ?? '',
      baseUrl: khaltiBaseUrl,
      returnUrl: process.env.KHALTI_RETURN_URL ?? `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/payment/khalti/return`,
      websiteUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
    },
    esewa: {
      // Sandbox merchant code is the public "EPAYTEST".
      merchantCode: process.env.ESEWA_MERCHANT_CODE ?? 'EPAYTEST',
      secretKey: process.env.ESEWA_SECRET_KEY ?? '8gBm/:&EnhH.1/q(',
      baseUrl: esewaBaseUrl,
      successUrl: process.env.ESEWA_SUCCESS_URL ?? `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/payment/esewa/return`,
      failureUrl: process.env.ESEWA_FAILURE_URL ?? `${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/payment/esewa/failure`,
    },
  },
  aiServices: {
    recommendation: process.env.AI_RECOMMENDATION_URL ?? 'http://localhost:8001',
    chatbot: process.env.AI_CHATBOT_URL ?? 'http://localhost:8002',
    rag: process.env.AI_RAG_URL ?? 'http://localhost:8003',
    forecasting: process.env.AI_FORECASTING_URL ?? 'http://localhost:8004',
    imageSearch: process.env.AI_IMAGE_SEARCH_URL ?? 'http://localhost:8005',
    content: process.env.AI_CONTENT_URL ?? 'http://localhost:8006',
  },
} as const;
