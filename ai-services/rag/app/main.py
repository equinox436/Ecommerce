"""RAG semantic product search.

Real text embeddings (sentence-transformers by default, OpenAI optional, with a
deterministic hashing fallback for dev/test) stored in Qdrant. Indexes the live
product catalog from MongoDB and serves semantic search over it.
"""

import sys
from contextlib import asynccontextmanager
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from fastapi import Depends, FastAPI
from pydantic import BaseModel, Field

from shared.app_factory import create_app
from shared.config import settings
from shared.embeddings import Embedder, get_embedder
from shared.repository import MongoProductRepository, ProductRepository
from shared.vectorstore import QdrantVectorStore, VectorStore, VectorPoint

COLLECTION_NAME = "products"

_repo: ProductRepository | None = None


def get_repository() -> ProductRepository:
    global _repo
    if _repo is None:
        _repo = MongoProductRepository(settings.mongodb_uri)
    return _repo


def get_embedder_dep() -> Embedder:
    return app.state.embedder


def get_vector_store() -> VectorStore:
    return app.state.vector_store


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Build the embedder + Qdrant store once per process (singleton).
    embedder = get_embedder(settings)
    store: VectorStore = QdrantVectorStore(settings.qdrant_url, settings.qdrant_api_key, COLLECTION_NAME)
    try:
        await store.ensure_collection(embedder.dim)
        _app.state.qdrant_connected = True
    except Exception:  # noqa: BLE001 - service still serves /health
        _app.state.qdrant_connected = False
    _app.state.embedder = embedder
    _app.state.vector_store = store
    yield


app = create_app("RAG Search Service")
app.router.lifespan_context = lifespan


def product_text(p: dict) -> str:
    tags = " ".join(p.get("tags", []) or [])
    return f"{p.get('name', '')} {p.get('description', '')} {p.get('category', '')} {tags}".strip()


def product_payload(p: dict) -> dict:
    return {
        "product_id": p["_id"],
        "name": p.get("name"),
        "category": p.get("category"),
        "price": p.get("price"),
        "snippet": (p.get("description", "") or "")[:200],
    }


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1)
    limit: int = Field(10, ge=1, le=50)


class SearchResult(BaseModel):
    product_id: str
    name: str
    score: float
    price: int | None = None
    snippet: str = ""


class SearchResponse(BaseModel):
    query: str
    results: list[SearchResult]


@app.post("/search", response_model=SearchResponse)
async def search(
    request: SearchRequest,
    embedder: Embedder = Depends(get_embedder_dep),
    store: VectorStore = Depends(get_vector_store),
):
    [vector] = await embedder.embed([request.query])
    hits = await store.search(vector, request.limit)
    results = [
        SearchResult(
            product_id=str(h.payload.get("product_id", h.id)),
            name=h.payload.get("name", "Unknown"),
            score=h.score,
            price=h.payload.get("price"),
            snippet=h.payload.get("snippet", ""),
        )
        for h in hits
    ]
    return SearchResponse(query=request.query, results=results)


@app.post("/reindex")
async def reindex(
    repo: ProductRepository = Depends(get_repository),
    embedder: Embedder = Depends(get_embedder_dep),
    store: VectorStore = Depends(get_vector_store),
):
    products = await repo.list_active(1000)
    if not products:
        return {"indexed": 0}
    await store.ensure_collection(embedder.dim)
    vectors = await embedder.embed([product_text(p) for p in products])
    points = [
        VectorPoint(id=p["_id"], vector=vec, payload=product_payload(p))
        for p, vec in zip(products, vectors)
    ]
    await store.upsert(points)
    return {"indexed": len(points)}


class IndexRequest(BaseModel):
    product_id: str


@app.post("/index")
async def index_product(
    request: IndexRequest,
    repo: ProductRepository = Depends(get_repository),
    embedder: Embedder = Depends(get_embedder_dep),
    store: VectorStore = Depends(get_vector_store),
):
    product = await repo.get(request.product_id)
    if not product:
        return {"status": "not_found", "product_id": request.product_id}
    await store.ensure_collection(embedder.dim)
    [vec] = await embedder.embed([product_text(product)])
    await store.upsert([VectorPoint(id=product["_id"], vector=vec, payload=product_payload(product))])
    return {"status": "indexed", "product_id": request.product_id}
