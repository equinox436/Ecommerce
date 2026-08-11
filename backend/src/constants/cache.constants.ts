/** Recommendation cache TTL: 5 minutes. */
export const RECS_CACHE_TTL = 300;

/** Trending products cache TTL: 2 minutes. */
export const TRENDING_CACHE_TTL = 120;

/** Forecast cache TTL: 1 hour. */
export const FORECAST_CACHE_TTL = 3600;

/** Cache key prefixes. */
export const CACHE_KEYS = {
  recommendations: (userId: string) => `recs:${userId}`,
  trending: (limit: number) => `trending:${limit}`,
  forecast: (productId: string, days: number) => `forecast:${productId}:${days}`,
} as const;
