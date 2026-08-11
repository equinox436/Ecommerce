"""AI content generation for admin product management.

Generates product descriptions, SEO titles, SEO meta descriptions, and tags via
Claude (through the shared LLM provider abstraction). Falls back to deterministic
templates when no LLM provider is configured so the service is always usable.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from typing import Literal

from pydantic import BaseModel, Field

from shared.app_factory import create_app
from shared.config import settings
from shared.llm import get_provider

app = create_app("Content Generation Service")

_provider = get_provider(settings)

ContentType = Literal["description", "seo_title", "seo_meta", "tags"]

SYSTEM_PROMPT = (
    "You are an expert e-commerce copywriter and SEO specialist. "
    "Write concise, accurate, conversion-focused product copy. "
    "Never invent specifications that were not provided."
)


class GenerateRequest(BaseModel):
    type: ContentType
    name: str = Field(..., min_length=1)
    category: str | None = None
    features: list[str] = []
    keywords: list[str] = []
    tone: str = "professional"


class GenerateResponse(BaseModel):
    type: ContentType
    result: str
    tags: list[str] | None = None


def _context(req: GenerateRequest) -> str:
    parts = [f"Product name: {req.name}"]
    if req.category:
        parts.append(f"Category: {req.category}")
    if req.features:
        parts.append("Features: " + ", ".join(req.features))
    if req.keywords:
        parts.append("Target keywords: " + ", ".join(req.keywords))
    parts.append(f"Tone: {req.tone}")
    return "\n".join(parts)


PROMPTS: dict[str, str] = {
    "description": (
        "Write a compelling product description of 2-3 short paragraphs for the product below. "
        "Highlight benefits and use cases. Return only the description.\n\n{context}"
    ),
    "seo_title": (
        "Write a single SEO-optimized product title under 60 characters for the product below. "
        "Return only the title.\n\n{context}"
    ),
    "seo_meta": (
        "Write a single SEO meta description under 155 characters for the product below. "
        "Return only the meta description.\n\n{context}"
    ),
    "tags": (
        "Generate 5-10 relevant search tags for the product below as a comma-separated list. "
        "Return only the comma-separated tags.\n\n{context}"
    ),
}


def _fallback(req: GenerateRequest) -> str:
    ctx_kw = ", ".join(req.keywords or req.features) or req.category or "quality"
    if req.type == "description":
        return (
            f"{req.name} is a {req.tone} {req.category or 'product'} designed to deliver great value. "
            f"Featuring {ctx_kw}, it is a reliable choice for everyday needs."
        )
    if req.type == "seo_title":
        base = f"{req.name} - {req.category}" if req.category else req.name
        return base[:60]
    if req.type == "seo_meta":
        return f"Shop {req.name}{(' in ' + req.category) if req.category else ''}. {ctx_kw}."[:155]
    # tags
    seed = [req.name, req.category, *req.features, *req.keywords]
    return ", ".join(t for t in seed if t)


def _parse_tags(text: str) -> list[str]:
    raw = text.replace("\n", ",")
    return [t.strip().lstrip("-•").strip() for t in raw.split(",") if t.strip()]


@app.post("/generate", response_model=GenerateResponse)
async def generate(req: GenerateRequest):
    if _provider is not None:
        prompt = PROMPTS[req.type].format(context=_context(req))
        result = (await _provider.chat(system=SYSTEM_PROMPT, messages=[{"role": "user", "content": prompt}], max_tokens=400)).strip()
    else:
        result = _fallback(req)

    tags = _parse_tags(result) if req.type == "tags" else None
    return GenerateResponse(type=req.type, result=result, tags=tags)
