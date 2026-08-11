"""Text embedding abstraction for RAG.

Default is a real local model (sentence-transformers). OpenAI is an optional
real provider. When neither is available the deterministic feature-hashing
embedder is used so dev/test environments still produce stable, lexically
meaningful vectors (clearly NOT semantic — for production install
sentence-transformers or set an OpenAI key).
"""

from __future__ import annotations

import hashlib
import math
import re
from typing import Protocol, Sequence, runtime_checkable

_TOKEN_RE = re.compile(r"[a-z0-9]+")


def _tokens(text: str) -> list[str]:
    return _TOKEN_RE.findall(text.lower())


@runtime_checkable
class Embedder(Protocol):
    name: str

    @property
    def dim(self) -> int: ...

    async def embed(self, texts: Sequence[str]) -> list[list[float]]: ...


class HashingEmbedder:
    """Deterministic feature-hashing embedder (dev/test fallback).

    Hashes tokens into `dim` buckets with signed counts, then L2-normalizes.
    Shared vocabulary -> higher cosine similarity, so index/search round-trips
    behave sensibly without a model download or API key.
    """

    name = "hashing"

    def __init__(self, dim: int = 384) -> None:
        self._dim = dim

    @property
    def dim(self) -> int:
        return self._dim

    async def embed(self, texts: Sequence[str]) -> list[list[float]]:
        out: list[list[float]] = []
        for text in texts:
            vec = [0.0] * self._dim
            for tok in _tokens(text):
                h = int(hashlib.md5(tok.encode()).hexdigest(), 16)
                idx = h % self._dim
                sign = 1.0 if (h >> 7) & 1 else -1.0
                vec[idx] += sign
            norm = math.sqrt(sum(x * x for x in vec)) or 1.0
            out.append([x / norm for x in vec])
        return out


class SentenceTransformerEmbedder:
    name = "sentence-transformers"

    def __init__(self, model_name: str = "all-MiniLM-L6-v2") -> None:
        from sentence_transformers import SentenceTransformer  # lazy, optional dep

        self._model = SentenceTransformer(model_name)
        self._dim = int(self._model.get_sentence_embedding_dimension())

    @property
    def dim(self) -> int:
        return self._dim

    async def embed(self, texts: Sequence[str]) -> list[list[float]]:
        # SentenceTransformer is synchronous/CPU-bound; encode normalized vectors.
        vectors = self._model.encode(list(texts), normalize_embeddings=True)
        return [list(map(float, v)) for v in vectors]


class OpenAIEmbedder:
    name = "openai"

    # text-embedding-3-small is 1536-dim.
    def __init__(self, api_key: str, model: str = "text-embedding-3-small", dim: int = 1536) -> None:
        from openai import AsyncOpenAI

        self._client = AsyncOpenAI(api_key=api_key)
        self._model = model
        self._dim = dim

    @property
    def dim(self) -> int:
        return self._dim

    async def embed(self, texts: Sequence[str]) -> list[list[float]]:
        resp = await self._client.embeddings.create(model=self._model, input=list(texts))
        return [d.embedding for d in resp.data]


def get_embedder(settings) -> Embedder:
    """Resolve an embedder from settings, falling back to hashing on failure."""
    import logging

    provider = (settings.embedding_provider or "sentence-transformers").strip().lower()
    try:
        if provider == "sentence-transformers":
            return SentenceTransformerEmbedder(settings.embedding_model)
        if provider == "openai":
            if not settings.openai_api_key:
                raise RuntimeError("OPENAI_API_KEY not set")
            return OpenAIEmbedder(settings.openai_api_key, settings.openai_embedding_model)
        if provider == "hashing":
            return HashingEmbedder()
    except Exception as exc:  # noqa: BLE001 - intentional graceful fallback
        logging.getLogger("embeddings").warning(
            "Embedding provider %r unavailable (%s); falling back to deterministic hashing embedder.",
            provider,
            exc,
        )
    return HashingEmbedder()
