"""Demand forecasting with Redis Streams consumer.

HTTP endpoints serve cached forecasts immediately.
A background asyncio task consumes `stream:ai:forecasting` and recomputes
forecasts after order confirmations — checkout is never blocked.
"""

import asyncio
import json
import logging
import sys
from contextlib import asynccontextmanager
from datetime import date, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

import redis.asyncio as aioredis
from fastapi import FastAPI, Query
from pydantic import BaseModel

from shared.app_factory import create_app
from shared.config import settings

logger = logging.getLogger("Forecasting Service")

# ── Constants ─────────────────────────────────────────────────────────────────
STREAM_NAME    = "stream:ai:forecasting"
CONSUMER_GROUP = "forecasting-workers"
CONSUMER_NAME  = "worker-1"
CACHE_TTL      = 3600   # forecasts valid 1 hour
BLOCK_MS       = 5_000

# ── Forecast computation ──────────────────────────────────────────────────────

def _compute_forecast(product_id: str, days: int) -> dict:
    """
    Simple seasonal baseline.  Replace with numpy linear regression or
    Prophet/ARIMA once historical order data is available.
    """
    base_demand = 10 + (hash(product_id) % 20)
    forecast_points = []
    for i in range(days):
        d = date.today() + timedelta(days=i + 1)
        seasonal   = 1 + 0.2 * ((i % 7) / 7)
        predicted  = round(base_demand * seasonal, 2)
        lower      = round(predicted * 0.8, 2)
        upper      = round(predicted * 1.2, 2)
        forecast_points.append({
            "date": d.isoformat(),
            "predicted_demand": predicted,
            "lower_bound": lower,
            "upper_bound": upper,
        })
    return {
        "product_id": product_id,
        "horizon_days": days,
        "forecast": forecast_points,
        "model": "seasonal_baseline",
    }


async def _refresh_and_cache(redis: aioredis.Redis, product_id: str, days: int = 30) -> None:
    try:
        data = _compute_forecast(product_id, days)
        key  = f"forecast:{product_id}:{days}"
        await redis.setex(key, CACHE_TTL, json.dumps(data))
        logger.info("Refreshed forecast for product %s", product_id)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to refresh forecast for %s: %s", product_id, exc)


# ── Redis Streams consumer ────────────────────────────────────────────────────

async def _ensure_consumer_group(redis: aioredis.Redis) -> None:
    try:
        await redis.xgroup_create(STREAM_NAME, CONSUMER_GROUP, id="0", mkstream=True)
    except Exception as exc:
        if "BUSYGROUP" not in str(exc):
            logger.warning("Could not create consumer group: %s", exc)


async def _stream_consumer(redis: aioredis.Redis) -> None:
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
                    product_id = fields.get("product_id", "")
                    if product_id:
                        await _refresh_and_cache(redis, product_id)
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
    try:
        redis = await aioredis.from_url(
            settings.redis_url, encoding="utf-8", decode_responses=True
        )
        await redis.ping()
        _app.state.redis = redis
        _app.state.redis_connected = True
        task = asyncio.create_task(_stream_consumer(redis))
        _app.state.consumer_task = task
        logger.info("Redis connected and stream consumer running")
    except Exception as exc:  # noqa: BLE001
        logger.warning("Redis unavailable (%s) — stream consumer disabled", exc)
        _app.state.redis = None
        _app.state.redis_connected = False
        _app.state.consumer_task = None

    yield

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


app = create_app("Forecasting Service")
app.router.lifespan_context = lifespan


# ── Schemas ───────────────────────────────────────────────────────────────────

class ForecastPoint(BaseModel):
    date: str
    predicted_demand: float
    lower_bound: float
    upper_bound: float


class ForecastResponse(BaseModel):
    product_id: str
    horizon_days: int
    forecast: list[ForecastPoint]
    model: str
    stale: bool = False


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/forecast/{product_id}", response_model=ForecastResponse)
async def forecast_demand(
    product_id: str,
    days: int = Query(30, ge=7, le=90),
):
    redis = app.state.redis
    cache_key = f"forecast:{product_id}:{days}"

    # Serve from cache (stale-while-revalidate pattern).
    if redis:
        try:
            raw = await redis.get(cache_key)
            if raw:
                cached = json.loads(raw)
                return ForecastResponse(**cached, stale=False)
        except Exception:  # noqa: BLE001
            pass

    # Cache miss — compute synchronously, then cache.
    data = _compute_forecast(product_id, days)
    if redis:
        try:
            await redis.setex(cache_key, CACHE_TTL, json.dumps(data))
        except Exception:  # noqa: BLE001
            pass

    return ForecastResponse(**data, stale=False)


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "Forecasting Service",
        "redis_connected": app.state.redis_connected,
        "stream_consumer": "running" if getattr(app.state, "consumer_task", None) else "disabled",
    }
