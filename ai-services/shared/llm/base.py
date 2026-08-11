"""LLM provider interface shared across AI microservices."""

from __future__ import annotations

from typing import Protocol, Sequence, TypedDict, runtime_checkable


class ChatMessage(TypedDict):
    """A single conversational turn. `role` is "user" or "assistant"."""

    role: str
    content: str


@runtime_checkable
class LLMProvider(Protocol):
    """Minimal chat interface every provider implements.

    The system prompt is passed separately from the message history so providers
    that model it as a dedicated field (Anthropic) and providers that fold it
    into the message list (OpenAI) can each do the right thing.
    """

    name: str

    async def chat(
        self,
        *,
        system: str,
        messages: Sequence[ChatMessage],
        max_tokens: int = 500,
    ) -> str:
        """Return the assistant's reply text for the given history."""
        ...
