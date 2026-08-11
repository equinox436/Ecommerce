"""Anthropic (Claude) implementation of the LLM provider interface."""

from __future__ import annotations

from typing import Sequence

from .base import ChatMessage


class AnthropicProvider:
    name = "anthropic"

    def __init__(self, api_key: str, model: str) -> None:
        # Imported lazily so the dependency is only required when this provider
        # is actually selected.
        from anthropic import AsyncAnthropic

        self._client = AsyncAnthropic(api_key=api_key)
        self._model = model

    async def chat(
        self,
        *,
        system: str,
        messages: Sequence[ChatMessage],
        max_tokens: int = 500,
    ) -> str:
        response = await self._client.messages.create(
            model=self._model,
            max_tokens=max_tokens,
            system=system,
            messages=[{"role": m["role"], "content": m["content"]} for m in messages],
        )
        # response.content is a list of blocks; concatenate the text blocks.
        text = "".join(block.text for block in response.content if block.type == "text")
        return text or "I couldn't generate a response."
