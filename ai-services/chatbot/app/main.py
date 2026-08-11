"""Conversational, product-aware shopping assistant powered by Claude.

Retrieves relevant catalog products (by query text and optional budget) from the
real product repository and grounds the LLM with that context, enabling budget
recommendations, product comparisons, and general shopping assistance.

Session storage: Redis-backed (key: chat:session:{session_id}, TTL 3600s).
Falls back to an empty in-memory context for the request lifetime when Redis
is unavailable — the service never fails hard on a cache miss.
"""

import json
import logging
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

import redis.asyncio as aioredis
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, Field

from shared.app_factory import create_app
from shared.config import settings
from shared.llm import get_provider
from shared.repository import MongoProductRepository, ProductRepository

logger = logging.getLogger("Chatbot Service")

# ── Constants ────────────────────────────────────────────────────────────────
SESSION_TTL = 3600        # seconds — 1 hour
MAX_HISTORY  = 20         # messages kept per session
SESSION_KEY  = "chat:session:{session_id}"
COLLECTION_NAME = "product_images"

# ── App + lifespan ────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Create Redis pool and LLM provider once per process."""
    try:
        pool = aioredis.from_url(
            settings.redis_url,
            encoding="utf-8",
            decode_responses=True,
            socket_connect_timeout=3,
        )
        # Verify connectivity at startup — fail fast rather than silently degrade.
        await pool.ping()
        _app.state.redis = pool
        _app.state.redis_connected = True
        logger.info("Redis connected: %s", settings.redis_url)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Redis unavailable at startup (%s) — sessions will not persist", exc)
        _app.state.redis = None
        _app.state.redis_connected = False

    _app.state.llm_provider = get_provider(settings)
    yield

    if _app.state.redis:
        await _app.state.redis.aclose()


app = create_app("Chatbot Service")
app.router.lifespan_context = lifespan

# ── Repository (singleton, lazy) ──────────────────────────────────────────────
_repo: ProductRepository | None = None


def get_repository() -> ProductRepository:
    global _repo
    if _repo is None:
        _repo = MongoProductRepository(settings.mongodb_uri)
    return _repo


# ── Session helpers ───────────────────────────────────────────────────────────

async def _load_session(redis, session_id: str) -> list[dict]:
    """Return message history from Redis; empty list on miss or Redis down."""
    if redis is None:
        return []
    try:
        raw = await redis.get(SESSION_KEY.format(session_id=session_id))
        return json.loads(raw) if raw else []
    except Exception as exc:  # noqa: BLE001
        logger.warning("Redis read failed for session %s: %s", session_id, exc)
        return []


async def _save_session(redis, session_id: str, history: list[dict]) -> None:
    """Persist history to Redis; silently skip on Redis down."""
    if redis is None:
        return
    # Truncate before writing to keep payloads small.
    trimmed = history[-MAX_HISTORY:]
    try:
        await redis.setex(
            SESSION_KEY.format(session_id=session_id),
            SESSION_TTL,
            json.dumps(trimmed),
        )
    except Exception as exc:  # noqa: BLE001
        logger.warning("Redis write failed for session %s: %s", session_id, exc)


# ── Pydantic schemas ──────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1)
    session_id: str | None = None
    user_id: str | None = None
    budget: int | None = Field(default=None, description="Optional budget in NPR paisa")


class ChatResponse(BaseModel):
    response: str
    session_id: str
    products: list[dict] = []


# ── System prompt ─────────────────────────────────────────────────────────────

BASE_SYSTEM_PROMPT = (
    "You are a helpful e-commerce shopping assistant for a Nepal-based store. "
    "Prices are in NPR. Help users find products, compare options, stay within budget, "
    "and answer shopping questions. Only recommend products from the provided catalog "
    "context; if nothing fits, say so honestly."
)


def _format_catalog(products: list[dict]) -> str:
    if not products:
        return "No matching products were found in the catalog."
    lines = []
    for p in products:
        price_npr = f"रू {int(p.get('price', 0)) / 100:.2f}"
        rating = p.get("rating", 0)
        lines.append(
            f"- {p.get('name')} | {p.get('category')} | {price_npr} | rating {rating} | id={p['_id']}"
        )
    return "Relevant products from the catalog:\n" + "\n".join(lines)


async def _retrieve_products(
    repo: ProductRepository, message: str, budget: int | None
) -> list[dict]:
    if budget is not None:
        results = await repo.by_budget(budget, limit=8)
        if results:
            return results
    results = await repo.search_text(message, limit=8)
    if results:
        return results
    return await repo.trending(limit=5)


async def _generate_response(provider, message: str, history: list[dict], catalog: str) -> str:
    system = f"{BASE_SYSTEM_PROMPT}\n\n{catalog}"
    if provider is not None:
        try:
            return await provider.chat(
                system=system,
                messages=[*history, {"role": "user", "content": message}],
                max_tokens=600,
            )
        except Exception as exc:  # noqa: BLE001
            raise HTTPException(status_code=503, detail=f"LLM_UNAVAILABLE: {exc}") from exc

    return (
        "I'm your AI shopping assistant. Based on our catalog, here are some options:\n"
        f"{catalog}\n"
        "(Configure ANTHROPIC_API_KEY for full conversational responses.)"
    )


# ── Route ─────────────────────────────────────────────────────────────────────

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, repo: ProductRepository = Depends(get_repository)):
    redis = app.state.redis
    provider = app.state.llm_provider

    # New session: generate a UUID; existing session: use the provided ID.
    is_new_session = request.session_id is None
    session_id = request.session_id or str(uuid.uuid4())

    # Load history from Redis (empty list when Redis is down or session is new).
    history = await _load_session(redis, session_id)

    products = await _retrieve_products(repo, request.message, request.budget)
    catalog = _format_catalog(products)

    response_text = await _generate_response(provider, request.message, history, catalog)

    # Append new turn and persist.
    history.append({"role": "user", "content": request.message})
    history.append({"role": "assistant", "content": response_text})
    await _save_session(redis, session_id, history)

    if is_new_session:
        logger.info("New chat session created: %s", session_id)

    return ChatResponse(response=response_text, session_id=session_id, products=products)


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "Chatbot Service",
        "redis_connected": app.state.redis_connected,
    }
