"""Provider-agnostic LLM abstraction for the AI microservices.

Defaults to Anthropic (Claude); OpenAI is supported as an optional provider.
"""

from .base import ChatMessage, LLMProvider
from .factory import get_provider

__all__ = ["ChatMessage", "LLMProvider", "get_provider"]
