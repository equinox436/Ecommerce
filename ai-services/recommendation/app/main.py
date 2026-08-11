"""Recommendation service with Redis Streams consumer.

HTTP endpoints serve cached recommendations immediately.
A background asyncio task consumes `stream:ai:recommendations` and refreshes
the per-user cache asynchronously — order confirmations never block.
"""

import asyncio
import json
import logging
import sys
from contextlib import asynccontextmanager
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

import redis.asyncio as aioredis
from fastapi import Depends, FastAPI, HTTPException, Query
from pydantic import BaseModel

from shared.app_factory import create_app
from shared.config import settings
from shared.recommend import content_based, similar_products
from shared.repository import MongoProductRepository, ProductRepository

logger = logging.getLogger("Recommendation Service")

# ── Constants ─────────────────────────────────────────────────────────────────
STREAM_NAME     = "stream:ai:recommendations"
CONSUMER_GROUP  = "recommendation-workers"
CONSUMER_NAME   = "worker-1"
CACHE_TTL       = 300   # seconds
BLOCK_MS        = 5_000 # XREADGROUP block timeout


# ── Repository (singleton, lazy) ─────────────────────────────────────────────
_repo: ProductRepository | None = None

def get_repository() -> ProductRepository:
    global _repo
    if _repo is None:
        _repo = MongoProductRepository(settings.mongodb_uri)
    return _repo


# ── Core recommendation logic ─────────────────────────────────────────────────

async def _build_recommendations(user_id: str, repo: ProductRepository, limit: int = 10) -> dict:
    purchased = await repo.user_purchased_ids(user_id)
    viewed    = await repo.user_viewed(user_id, 20)
    history_ids = list({*purchased, *(p["_id"] for p in viewed)})
    history     = await repo.get_many(history_ids) if history_ids else []

    if history:
        candidates = await repo.list_active(200)
        recs = content_based(history, candidates, limit, exclude_ids=history_ids)
        strategy = "content_based" if recs else "popularity_fallback"
        if not recs:
            recs = await repo.trending(limit)
    else:
        recs     = await repo.trending(limit)
        strategy = "popularity_fallback"

    return {
        "user_id": user_id,
        "recommendations": recs[:limit],
        "strategy": strategy,
    }


async def _refresh_and_cache(redis: aioredis.Redis, user_id: str, repo: ProductRepository) -> None:
    """Build fresh recommendations and store them in Redis."""
    try:
        data = await _build_recommendations(user_id, repo)
        await redis.setex(f"recs:{user_id}", CACHE_TTL, json.dumps(data))
        logger.info("Refreshed recommendations for user %s", user_id)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to refresh recommendations for %s: %s", user_id, exc)


# ── Redis Streams consumer ────────────────────────────────────────────────────

async def _ensure_consumer_group(redis: aioredis.Redis) -> None:
    try:
        await redis.xgroup_create(STREAM_NAME, CONSUMER_GROUP, id="0", mkstream=True)
        logger.info("Consumer group '%s' created on '%s'", CONSUMER_GROUP, STREAM_NAME)
    except Exception as exc:
        if "BUSYGROUP" in str(exc):
            pass  # group already exists — normal on restart
        else:
            logger.warning("Could not create consumer group: %s", exc)


async def _stream_consumer(redis: aioredis.Redis, repo: ProductRepository) -> None:
    """
    Consume stream:ai:recommendations as a consumer group.
    Each message carries a `user_id` field; we refresh that user's cache.
    """
    await _ensure_consumer_group(redis)
    logger.info("Stream consumer started on '%s'", STREAM_NAME)

    while True:
        try:
            results = await redis.xreadgroup(
                groupname=CONSUMER_GROUP,
                consumername=CONSUMER_NAME,
                streams={STREAM_NAME: ">"},
                count=10,
                block=BLOCK_MS,
            )
            if not results:
                continue

            for _stream, messages in results:
                for msg_id, fields in messages:
                    user_id = fields.get("user_id", "")
                    if user_id:
                        await _refresh_and_cache(redis, user_id, repo)
                    # Acknowledge processed message so it won't be re-delivered.
                    await redis.xack(STREAM_NAME, CONSUMER_GROUP, msg_id)

        except asyncio.CancelledError:
            logger.info("Stream consumer shutting down")
            break
        except Exception as exc:  # noqa: BLE001
            logger.warning("Stream consumer error (retrying in 5s): %s", exc)
            await asyncio.sleep(5)


# ── Lifespan ──────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(_app: FastAPI):
    repo = get_repository()

    try:
        redis = await aioredis.from_url(
            settings.redis_url, encoding="utf-8", decode_responses=True
        )
        await redis.ping()
        _app.state.redis = redis
        _app.state.redis_connected = True
        # Start the background stream consumer.
        task = asyncio.create_task(_stream_consumer(redis, repo))
        _app.state.consumer_task = task
        logger.info("Redis connected and stream consumer running")
    except Exception as exc:  # noqa: BLE001
        logger.warning("Redis unavailable (%s) — stream consumer disabled", exc)
        _app.state.redis = None
        _app.state.redis_connected = False
        _app.state.consumer_task = None

    yield

    # Shutdown: cancel the consumer task cleanly.
    task = getattr(_app.state, "consumer_task", None)
    if task:
        task.cancel()
        try:
            await task
        except asyncio.CancelledError:
            pass

    r = getattr(_app.state, "redis", None)
    if r:
        await r.aclose()


app = create_app("Recommendation Service")
app.router.lifespan_context = lifespan


# ── Schemas ───────────────────────────────────────────────────────────────────

class RecommendationResponse(BaseModel):
    user_id: str
    recommendations: list[dict]
    strategy: str
    stale: bool = False


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/recommend", response_model=RecommendationResponse)
async def recommend(
    user_id: str = Query(...),
    limit: int = Query(10, ge=1, le=50),
    repo: ProductRepository = Depends(get_repository),
):
    redis = app.state.redis

    # Return cached result immediately if available (even stale from a prior run).
    if redis:
        try:
            cache_key = f"recs:{user_id}:{limit}"
            raw = await redis.get(cache_key)
            if raw:
                cached = json.loads(raw)
                return RecommendationResponse(**cached, stale=False)
        except Exception:  # noqa: BLE001
            pass

    # Cache miss — compute synchronously this once, then cache for next time.
    data = await _build_recommendations(user_id, repo, limit)
    if redis:
        try:
            await redis.setex(cache_key, CACHE_TTL, json.dumps(data))
        except Exception:  # noqa: BLE001
            pass

    return RecommendationResponse(**data, stale=False)


@app.get("/similar/{product_id}")
async def similar(
    product_id: str,
    limit: int = Query(10, ge=1, le=50),
    repo: ProductRepository = Depends(get_repository),
):
    target = await repo.get(product_id)
    if not target:
        raise HTTPException(status_code=404, detail="Product not found")
    candidates = await repo.list_active(200)
    return {"product_id": product_id, "similar": similar_products(target, candidates, limit)}


@app.get("/trending")
async def trending(
    limit: int = Query(10, ge=1, le=50),
    repo: ProductRepository = Depends(get_repository),
):
    return {"trending": await repo.trending(limit)}


@app.get("/recently-viewed")
async def recently_viewed(
    user_id: str = Query(...),
    limit: int = Query(10, ge=1, le=50),
    repo: ProductRepository = Depends(get_repository),
):
    return {"user_id": user_id, "products": await repo.user_viewed(user_id, limit)}


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "Recommendation Service",
        "redis_connected": app.state.redis_connected,
        "stream_consumer": "running" if getattr(app.state, "consumer_task", None) else "disabled",
    }
