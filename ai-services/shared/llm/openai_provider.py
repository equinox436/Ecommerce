"""OpenAI implementation of the LLM provider interface (optional)."""

from __future__ import annotations

from typing import Sequence

from .base import ChatMessage


class OpenAIProvider:
    name = "openai"

    def __init__(self, api_key: str, model: str) -> None:
        from openai import AsyncOpenAI

        self._client = AsyncOpenAI(api_key=api_key)
        self._model = model

    async def chat(
        self,
        *,
        system: str,
        messages: Sequence[ChatMessage],
        max_tokens: int = 500,
    ) -> str:
        # OpenAI folds the system prompt into the message list.
        payload = [{"role": "system", "content": system}, *messages]
        completion = await self._client.chat.completions.create(
            model=self._model,
            messages=payload,
            max_tokens=max_tokens,
        )
        return completion.choices[0].message.content or "I couldn't generate a response."
