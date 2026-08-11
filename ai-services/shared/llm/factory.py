"""Select an LLM provider from settings.

Returns `None` when the configured provider has no API key, so callers can fall
back to a canned response instead of erroring.
"""

from __future__ import annotations

from typing import Optional

from ..config import Settings
from .base import LLMProvider


def get_provider(settings: Settings) -> Optional[LLMProvider]:
    provider = (settings.llm_provider or "anthropic").strip().lower()

    if provider == "anthropic":
        if not settings.anthropic_api_key:
            return None
        from .anthropic_provider import AnthropicProvider

        return AnthropicProvider(settings.anthropic_api_key, settings.chat_model)

    if provider == "openai":
        if not settings.openai_api_key:
            return None
        from .openai_provider import OpenAIProvider

        return OpenAIProvider(settings.openai_api_key, settings.openai_chat_model)

    raise ValueError(f"Unknown LLM provider: {settings.llm_provider!r} (expected 'anthropic' or 'openai')")
