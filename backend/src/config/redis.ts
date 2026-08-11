import Redis from "ioredis";
import { config } from "./index";
import { logger } from "../utils/logger";

let redis: Redis | null = null;

export function getRedis(): Redis | null {
  if (!config.redisUrl || config.redisUrl.trim() === "") {
    return null;
  }

  if (!redis) {
    redis = new Redis(config.redisUrl, {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });

    redis.on("connect", () => logger.info("Connected to Redis"));
    redis.on("error", (err) =>
      logger.warn("Redis error (non-fatal): " + err.message)
    );
  }

  return redis;
}

export async function connectRedis(): Promise<void> {
  const client = getRedis();

  if (!client) {
    logger.warn("Redis disabled (no REDIS_URL provided)");
    return;
  }

  try {
    await client.connect();
  } catch (err) {
    logger.warn("Redis failed to connect (continuing without it)");
  }
}