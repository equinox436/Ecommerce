/**
 * AI Service — HTTP proxy layer with circuit breakers + Redis cache.
 *
 * Every call to an AI microservice goes through a circuit breaker:
 *   CLOSED    → call proceeds normally.
 *   OPEN      → fallback value returned immediately (no latency hit).
 *   HALF_OPEN → one probe call allowed after the reset window.
 *
 * Correlation IDs (X-Request-ID) are propagated automatically via
 * the AsyncLocalStorage interceptor wired in the correlation middleware.
 */
import axios, { InternalAxiosRequestConfig } from 'axios';
import { AsyncLocalStorage } from 'async_hooks';
import { config } from '../../config';
import { getRedis } from '../../config/redis';
import { logger } from '../../utils/logger';
import {
  recommendationBreaker,
  forecastBreaker,
  ragBreaker,
  chatBreaker,
  imageSearchBreaker,
  contentBreaker,
} from './circuit-breaker';

// ── Correlation ID propagation ────────────────────────────────────────────────
export const correlationStorage = new AsyncLocalStorage<string>();

const aiClient = axios.create({ timeout: 30_000 });

aiClient.interceptors.request.use((cfg: InternalAxiosRequestConfig) => {
  const requestId = correlationStorage.getStore();
  if (requestId) cfg.headers.set('X-Request-ID', requestId);
  return cfg;
});

// ── Cache helpers ─────────────────────────────────────────────────────────────
async function cacheGet<T>(key: string): Promise<(T & { stale?: boolean }) | null> {
  const redis = getRedis();
  if (!redis) return null;
  try {
    const raw = await redis.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function cacheSet(key: string, value: unknown, ttlSeconds: number): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  try {
    await redis.setex(key, ttlSeconds, JSON.stringify(value));
  } catch {
    /* best-effort */
  }
}

// ── Recommendations ───────────────────────────────────────────────────────────
export async function getRecommendations(userId: string, limit = 10) {
  const cacheKey = `recs:${userId}`;
  const cached = await cacheGet(cacheKey);

  return recommendationBreaker.call(async () => {
    const { data } = await aiClient.get(`${config.aiServices.recommendation}/recommend`, {
      params: { user_id: userId, limit },
    });
    await cacheSet(cacheKey, data, 300);
    return data;
  }).then(async (result) => {
    if ((result as any)?.stale === true && cached) return { ...cached, stale: true };
    return result;
  }).catch(async () => {
    return cached ? { ...cached, stale: true } : { recommendations: [], strategy: 'unavailable', stale: true };
  });
}

export async function getSimilarProducts(productId: string, limit = 10) {
  return recommendationBreaker.call(async () => {
    const { data } = await aiClient.get(
      `${config.aiServices.recommendation}/similar/${productId}`,
      { params: { limit } }
    );
    return data;
  });
}

export async function getTrending(limit = 10) {
  const cacheKey = `trending:${limit}`;
  const cached = await cacheGet(cacheKey);

  return recommendationBreaker.call(async () => {
    const { data } = await aiClient.get(`${config.aiServices.recommendation}/trending`, {
      params: { limit },
    });
    await cacheSet(cacheKey, data, 120);
    return data;
  }).then(async (result) => {
    if ((result as any)?.stale === true && cached) return { ...cached, stale: true };
    return result;
  });
}

export async function getRecentlyViewed(userId: string, limit = 10) {
  return recommendationBreaker.call(async () => {
    const { data } = await aiClient.get(`${config.aiServices.recommendation}/recently-viewed`, {
      params: { user_id: userId, limit },
    });
    return data;
  });
}

// ── Chatbot ───────────────────────────────────────────────────────────────────
export async function chatWithBot(
  message: string,
  sessionId?: string,
  userId?: string,
  budget?: number
) {
  return chatBreaker.call(async () => {
    const { data } = await aiClient.post(`${config.aiServices.chatbot}/chat`, {
      message,
      session_id: sessionId,
      user_id: userId,
      budget,
    });
    return data;
  });
}

// ── RAG Search ────────────────────────────────────────────────────────────────
export async function ragSearch(query: string, limit = 10) {
  return ragBreaker.call(async () => {
    const { data } = await aiClient.post(`${config.aiServices.rag}/search`, { query, limit });
    return data;
  });
}

// ── Content Generation ────────────────────────────────────────────────────────
export interface ContentGenerationInput {
  type: 'description' | 'seo_title' | 'seo_meta' | 'tags';
  name: string;
  category?: string;
  features?: string[];
  keywords?: string[];
  tone?: string;
}

export async function generateContent(input: ContentGenerationInput) {
  return contentBreaker.call(async () => {
    const { data } = await aiClient.post(`${config.aiServices.content}/generate`, input);
    return data;
  });
}

// ── Forecasting ───────────────────────────────────────────────────────────────
export async function getForecast(productId: string, days = 30) {
  const cacheKey = `forecast:${productId}:${days}`;
  const cached = await cacheGet(cacheKey);

  return forecastBreaker.call(async () => {
    const { data } = await aiClient.get(
      `${config.aiServices.forecasting}/forecast/${productId}`,
      { params: { days } }
    );
    await cacheSet(cacheKey, data, 3600);
    return data;
  }).then(async (result) => {
    if ((result as any)?.stale === true && cached) return { ...cached, stale: true };
    return result;
  });
}

// ── Image Search ──────────────────────────────────────────────────────────────
export async function imageSearch(imageUrl: string, limit = 10) {
  return imageSearchBreaker.call(async () => {
    const { data } = await aiClient.post(`${config.aiServices.imageSearch}/search`, {
      image_url: imageUrl,
      limit,
    });
    return data;
  });
}

// ── Circuit breaker status ────────────────────────────────────────────────────
export function getCircuitBreakerStatus() {
  return {
    recommendation: recommendationBreaker.getState(),
    forecasting: forecastBreaker.getState(),
    rag: ragBreaker.getState(),
    chatbot: chatBreaker.getState(),
    imageSearch: imageSearchBreaker.getState(),
    content: contentBreaker.getState(),
  };
}
