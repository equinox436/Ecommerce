"""Vector store abstraction for RAG.

Qdrant in production; an in-memory cosine store for dev/tests. Both share the
same interface so services don't depend on Qdrant directly.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Any, Protocol, Sequence, runtime_checkable


@dataclass
class VectorPoint:
    id: str
    vector: list[float]
    payload: dict[str, Any] = field(default_factory=dict)


@dataclass
class SearchHit:
    id: str
    score: float
    payload: dict[str, Any]


@runtime_checkable
class VectorStore(Protocol):
    async def ensure_collection(self, dim: int) -> None: ...
    async def upsert(self, points: Sequence[VectorPoint]) -> None: ...
    async def search(self, vector: Sequence[float], limit: int) -> list[SearchHit]: ...
    async def count(self) -> int: ...


def _cosine(a: Sequence[float], b: Sequence[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / ((na * nb) or 1.0)


class InMemoryVectorStore:
    """Simple, dependency-free cosine store for tests and local dev."""

    def __init__(self) -> None:
        self._points: dict[str, VectorPoint] = {}
        self._dim: int | None = None

    async def ensure_collection(self, dim: int) -> None:
        self._dim = dim

    async def upsert(self, points: Sequence[VectorPoint]) -> None:
        for p in points:
            self._points[p.id] = p

    async def search(self, vector: Sequence[float], limit: int) -> list[SearchHit]:
        scored = [
            SearchHit(id=p.id, score=_cosine(vector, p.vector), payload=p.payload)
            for p in self._points.values()
        ]
        scored.sort(key=lambda h: h.score, reverse=True)
        return scored[:limit]

    async def count(self) -> int:
        return len(self._points)


class QdrantVectorStore:
    """Qdrant-backed store using the async client."""

    def __init__(self, url: str, api_key: str | None, collection: str) -> None:
        from qdrant_client import AsyncQdrantClient

        self._client = AsyncQdrantClient(url=url, api_key=api_key or None)
        self._collection = collection

    async def ensure_collection(self, dim: int) -> None:
        from qdrant_client.models import Distance, VectorParams

        collections = await self._client.get_collections()
        names = {c.name for c in collections.collections}
        if self._collection not in names:
            await self._client.create_collection(
                collection_name=self._collection,
                vectors_config=VectorParams(size=dim, distance=Distance.COSINE),
            )

    async def upsert(self, points: Sequence[VectorPoint]) -> None:
        from qdrant_client.models import PointStruct

        await self._client.upsert(
            collection_name=self._collection,
            points=[PointStruct(id=p.id, vector=p.vector, payload=p.payload) for p in points],
        )

    async def search(self, vector: Sequence[float], limit: int) -> list[SearchHit]:
        results = await self._client.search(
            collection_name=self._collection,
            query_vector=list(vector),
            limit=limit,
        )
        return [
            SearchHit(id=str(r.id), score=float(r.score), payload=dict(r.payload or {}))
            for r in results
        ]

    async def count(self) -> int:
        info = await self._client.count(collection_name=self._collection)
        return int(info.count)

    async def close(self) -> None:
        await self._client.close()
