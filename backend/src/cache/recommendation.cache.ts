/**
 * Recommendation-specific cache helpers.
 * Wraps the generic redis.cache with domain-specific key patterns and TTLs.
 */
import { cacheGet, cacheSet } from './redis.cache';
import { CACHE_KEYS, RECS_CACHE_TTL, TRENDING_CACHE_TTL, FORECAST_CACHE_TTL } from '../constants/cache.constants';

export async function getRecommendationCache(userId: string) {
  return cacheGet(CACHE_KEYS.recommendations(userId));
}

export async function setRecommendationCache(userId: string, data: unknown) {
  return cacheSet(CACHE_KEYS.recommendations(userId), data, RECS_CACHE_TTL);
}

export async function getTrendingCache(limit: number) {
  return cacheGet(CACHE_KEYS.trending(limit));
}

export async function setTrendingCache(limit: number, data: unknown) {
  return cacheSet(CACHE_KEYS.trending(limit), data, TRENDING_CACHE_TTL);
}

export async function getForecastCache(productId: string, days: number) {
  return cacheGet(CACHE_KEYS.forecast(productId, days));
}

export async function setForecastCache(productId: string, days: number, data: unknown) {
  return cacheSet(CACHE_KEYS.forecast(productId, days), data, FORECAST_CACHE_TTL);
}
