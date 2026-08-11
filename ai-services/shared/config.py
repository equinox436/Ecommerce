"""Shared configuration for AI microservices."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # LLM provider selection. Defaults to Anthropic (Claude); "openai" is optional.
    llm_provider: str = "anthropic"
    anthropic_api_key: str = ""
    # Claude Haiku 4.5 — fast and cost-effective, well suited to a chat assistant.
    chat_model: str = "claude-haiku-4-5"

    # OpenAI remains supported as an optional provider (chat + embeddings).
    openai_api_key: str = ""
    openai_chat_model: str = "gpt-4o-mini"
    openai_embedding_model: str = "text-embedding-3-small"

    # Embeddings provider for RAG: "sentence-transformers" (local, real, default),
    # "openai", or "hashing" (deterministic dev/test fallback — not semantic).
    embedding_provider: str = "sentence-transformers"
    embedding_model: str = "all-MiniLM-L6-v2"

    # Data access.
    mongodb_uri: str = "mongodb://localhost:27017/ai-ecommerce"

    redis_url: str = "redis://localhost:6379"
    qdrant_url: str = "http://localhost:6333"
    qdrant_api_key: str = ""
    service_port: int = 8001

    class Config:
        env_file = ".env"


settings = Settings()
