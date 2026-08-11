"""Pure recommendation scoring (no I/O), so it is trivially unit-testable.

Content-based scoring uses category match + tag overlap, with a small
popularity tiebreaker so equally-relevant items rank by rating/reviews.
"""

from __future__ import annotations

from collections import Counter
from typing import Any, Sequence

Product = dict[str, Any]

CATEGORY_WEIGHT = 3.0
TAG_WEIGHT = 1.0
# Tiebreaker only: scaled by `rating` (0-5), so its max contribution (~0.5) stays
# below a single tag match. Must NOT use reviewCount here or popularity would
# dominate genuine category/tag relevance.
POPULARITY_WEIGHT = 0.1


class TasteProfile:
    def __init__(self, categories: Counter, tags: Counter) -> None:
        self.categories = categories
        self.tags = tags

    @property
    def empty(self) -> bool:
        return not self.categories and not self.tags


def build_profile(products: Sequence[Product]) -> TasteProfile:
    categories: Counter = Counter()
    tags: Counter = Counter()
    for p in products:
        if p.get("category"):
            categories[p["category"]] += 1
        for t in p.get("tags", []) or []:
            tags[t] += 1
    return TasteProfile(categories, tags)


def _popularity(p: Product) -> float:
    # Rating only (0-5) so the tiebreaker can't outweigh category/tag relevance.
    return float(p.get("rating", 0))


def score_against_profile(candidate: Product, profile: TasteProfile) -> float:
    score = 0.0
    if candidate.get("category") and candidate["category"] in profile.categories:
        score += CATEGORY_WEIGHT * profile.categories[candidate["category"]]
    for t in candidate.get("tags", []) or []:
        if t in profile.tags:
            score += TAG_WEIGHT * profile.tags[t]
    return score + POPULARITY_WEIGHT * _popularity(candidate)


def content_based(
    history: Sequence[Product],
    candidates: Sequence[Product],
    limit: int,
    exclude_ids: Sequence[str] = (),
) -> list[Product]:
    """Rank candidates by similarity to the taste profile from `history`."""
    profile = build_profile(history)
    excluded = set(map(str, exclude_ids))
    scored = [
        (score_against_profile(c, profile), c)
        for c in candidates
        if str(c["_id"]) not in excluded
    ]
    # Drop zero-relevance items only when we have a non-empty profile.
    if not profile.empty:
        scored = [(s, c) for (s, c) in scored if s > POPULARITY_WEIGHT * _popularity(c)] or scored
    scored.sort(key=lambda sc: sc[0], reverse=True)
    return [c for _, c in scored[:limit]]


def pairwise_similarity(a: Product, b: Product) -> float:
    score = 0.0
    if a.get("category") and a.get("category") == b.get("category"):
        score += CATEGORY_WEIGHT
    overlap = set(a.get("tags", []) or []) & set(b.get("tags", []) or [])
    score += TAG_WEIGHT * len(overlap)
    return score + POPULARITY_WEIGHT * _popularity(b)


def similar_products(target: Product, candidates: Sequence[Product], limit: int) -> list[Product]:
    tid = str(target["_id"])
    scored = [
        (pairwise_similarity(target, c), c) for c in candidates if str(c["_id"]) != tid
    ]
    scored.sort(key=lambda sc: sc[0], reverse=True)
    return [c for _, c in scored[:limit]]
