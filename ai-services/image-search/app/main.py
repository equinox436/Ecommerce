"""Visual product search using CLIP image embeddings stored in Qdrant.

Qdrant client is a process-level singleton initialised in the FastAPI lifespan,
eliminating per-request connection overhead.
"""

import logging
import sys
from contextlib import asynccontextmanager
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from fastapi import Depends, FastAPI, HTTPException, Request
from pydantic import BaseModel, Field, HttpUrl
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, PointStruct, VectorParams

from shared.app_factory import create_app
from shared.config import settings

logger = logging.getLogger("Image Search Service")

COLLECTION_NAME = "product_images"
# ViT-B/32 native embedding dimension.
# Replace with open-clip-torch when CLIP support is added.
EMBEDDING_DIM = 512


# ── Lifespan: Qdrant singleton ────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Open one QdrantClient connection for the process lifetime."""
    try:
        client = QdrantClient(
            url=settings.qdrant_url,
            api_key=settings.qdrant_api_key or None,
            timeout=10,
        )
        # Light connectivity check.
        client.get_collections()
        _app.state.qdrant = client
        _app.state.qdrant_connected = True
        logger.info("Qdrant connected: %s", settings.qdrant_url)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Qdrant unavailable at startup (%s) — image search will return fallback", exc)
        _app.state.qdrant = None
        _app.state.qdrant_connected = False

    yield

    if _app.state.qdrant:
        _app.state.qdrant.close()
        logger.info("Qdrant connection closed")


app = create_app("Image Search Service")
app.router.lifespan_context = lifespan


# ── Dependency ────────────────────────────────────────────────────────────────

def get_qdrant(request: Request) -> QdrantClient | None:
    """Inject the singleton Qdrant client (None when connection failed)."""
    return request.app.state.qdrant


# ── Embedding ─────────────────────────────────────────────────────────────────

async def embed_image(image_url: str) -> list[float]:
    """Generate image embedding.

    Priority:
    1. open-clip-torch CLIP ViT-B/32 (real visual embeddings — 512-dim).
    2. OpenAI text-embedding-3-small on the URL string (weak proxy, dev only).
    3. Deterministic SHA-256 hash fallback (dev/test only — not semantic).
    """
    # 1. CLIP via open-clip-torch (production path)
    try:
        import io

        import httpx
        import open_clip
        import torch
        from PIL import Image

        model, _, preprocess = open_clip.create_model_and_transforms(
            "ViT-B-32", pretrained="openai"
        )
        model.eval()

        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(image_url)
            resp.raise_for_status()

        img = Image.open(io.BytesIO(resp.content)).convert("RGB")
        tensor = preprocess(img).unsqueeze(0)  # type: ignore[arg-type]
        with torch.no_grad():
            features = model.encode_image(tensor)
            features /= features.norm(dim=-1, keepdim=True)
        return features[0].tolist()
    except ImportError:
        pass  # open-clip-torch not installed — fall through
    except Exception as exc:  # noqa: BLE001
        logger.warning("CLIP embedding failed (%s) — falling back", exc)

    # 2. OpenAI text embedding (weak proxy)
    if settings.openai_api_key:
        try:
            from openai import AsyncOpenAI

            oa = AsyncOpenAI(api_key=settings.openai_api_key)
            response = await oa.embeddings.create(
                model="text-embedding-3-small",
                input=f"product image: {image_url}",
            )
            return response.data[0].embedding
        except Exception as exc:  # noqa: BLE001
            logger.warning("OpenAI embedding failed (%s) — falling back to hash", exc)

    # 3. Deterministic hash fallback (dev/test only)
    import hashlib
    h = hashlib.sha256(image_url.encode()).digest()
    raw = [float(b) / 255.0 for b in h] * (EMBEDDING_DIM // len(h) + 1)
    return raw[:EMBEDDING_DIM]


def _ensure_collection(client: QdrantClient, dim: int) -> None:
    existing = {c.name for c in client.get_collections().collections}
    if COLLECTION_NAME not in existing:
        client.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config=VectorParams(size=dim, distance=Distance.COSINE),
        )
        logger.info("Created Qdrant collection '%s' (dim=%d)", COLLECTION_NAME, dim)


# ── Schemas ───────────────────────────────────────────────────────────────────

class ImageSearchRequest(BaseModel):
    image_url: HttpUrl
    limit: int = Field(10, ge=1, le=50)


class ImageSearchResult(BaseModel):
    product_id: str
    name: str
    image_url: str
    similarity: float


class ImageSearchResponse(BaseModel):
    results: list[ImageSearchResult]


class IndexImageRequest(BaseModel):
    product_id: str
    name: str
    image_url: HttpUrl


# ── Routes ────────────────────────────────────────────────────────────────────

@app.post("/search", response_model=ImageSearchResponse)
async def search_by_image(
    request: ImageSearchRequest,
    qdrant: QdrantClient | None = Depends(get_qdrant),
):
    if qdrant is None:
        # Graceful degradation when Qdrant is unavailable.
        return ImageSearchResponse(results=[])

    try:
        vector = await embed_image(str(request.image_url))
        hits = qdrant.search(
            collection_name=COLLECTION_NAME,
            query_vector=vector[:EMBEDDING_DIM],
            limit=request.limit,
        )
        results = [
            ImageSearchResult(
                product_id=str(hit.id),
                name=hit.payload.get("name", "Unknown") if hit.payload else "Unknown",
                image_url=hit.payload.get("image_url", "") if hit.payload else "",
                similarity=hit.score,
            )
            for hit in hits
        ]
    except Exception as exc:
        logger.error("Image search error: %s", exc)
        raise HTTPException(status_code=500, detail="Image search failed") from exc

    return ImageSearchResponse(results=results)


@app.post("/index")
async def index_image(
    request: IndexImageRequest,
    qdrant: QdrantClient | None = Depends(get_qdrant),
):
    if qdrant is None:
        raise HTTPException(status_code=503, detail="Qdrant unavailable")

    try:
        vector = await embed_image(str(request.image_url))
        _ensure_collection(qdrant, len(vector))
        qdrant.upsert(
            collection_name=COLLECTION_NAME,
            points=[
                PointStruct(
                    id=request.product_id,
                    vector=vector[:EMBEDDING_DIM],
                    payload={
                        "name": request.name,
                        "image_url": str(request.image_url),
                    },
                )
            ],
        )
        return {"status": "indexed", "product_id": request.product_id}
    except Exception as exc:
        logger.error("Index error for product %s: %s", request.product_id, exc)
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "Image Search Service",
        "qdrant_connected": app.state.qdrant_connected,
    }
