"""Product/order data access for the AI services.

`ProductRepository` is the seam: a MongoDB implementation for production and an
in-memory implementation for tests. Product dicts use string ids and integer
NPR paisa prices (matching the backend after the Phase 2 migration).
"""

from __future__ import annotations

from datetime import datetime
from typing import Any, Optional, Protocol, Sequence, runtime_checkable

Product = dict[str, Any]


def _convert_for_json(obj: Any) -> Any:
    """Recursively convert MongoDB ObjectIds and datetime objects to JSON-serializable types."""
    try:
        from bson import ObjectId
    except ImportError:
        ObjectId = None
    
    if ObjectId and isinstance(obj, ObjectId):
        return str(obj)
    if isinstance(obj, datetime):
        return obj.isoformat()
    if isinstance(obj, dict):
        return {k: _convert_for_json(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [_convert_for_json(item) for item in obj]
    return obj


def _score_popularity(p: Product) -> float:
    return float(p.get("rating", 0)) * float(p.get("reviewCount", 0))


@runtime_checkable
class ProductRepository(Protocol):
    async def list_active(self, limit: int = 200) -> list[Product]: ...
    async def get(self, product_id: str) -> Optional[Product]: ...
    async def get_many(self, ids: Sequence[str]) -> list[Product]: ...
    async def search_text(self, query: str, limit: int = 10) -> list[Product]: ...
    async def trending(self, limit: int = 10) -> list[Product]: ...
    async def by_budget(self, max_paisa: int, limit: int = 10, category: Optional[str] = None) -> list[Product]: ...
    async def user_purchased_ids(self, user_id: str) -> list[str]: ...
    async def user_viewed(self, user_id: str, limit: int = 10) -> list[Product]: ...


class InMemoryProductRepository:
    """In-memory repository for tests and local dev."""

    def __init__(
        self,
        products: list[Product],
        orders: Optional[list[dict[str, Any]]] = None,
        views: Optional[list[dict[str, Any]]] = None,
    ) -> None:
        self._products = {str(p["_id"]): {**p, "_id": str(p["_id"])} for p in products}
        self._orders = orders or []  # [{user, productIds: [..]}]
        self._views = views or []  # [{user, product, at}] newest last

    def _active(self) -> list[Product]:
        return [p for p in self._products.values() if p.get("isActive", True)]

    async def list_active(self, limit: int = 200) -> list[Product]:
        return self._active()[:limit]

    async def get(self, product_id: str) -> Optional[Product]:
        p = self._products.get(str(product_id))
        return p if p and p.get("isActive", True) else (p if p else None)

    async def get_many(self, ids: Sequence[str]) -> list[Product]:
        return [self._products[i] for i in map(str, ids) if i in self._products]

    async def search_text(self, query: str, limit: int = 10) -> list[Product]:
        q = query.lower()
        hits = [
            p
            for p in self._active()
            if q in p.get("name", "").lower()
            or q in p.get("description", "").lower()
            or any(q in t.lower() for t in p.get("tags", []))
        ]
        return hits[:limit]

    async def trending(self, limit: int = 10) -> list[Product]:
        return sorted(self._active(), key=_score_popularity, reverse=True)[:limit]

    async def by_budget(self, max_paisa: int, limit: int = 10, category: Optional[str] = None) -> list[Product]:
        items = [p for p in self._active() if int(p.get("price", 0)) <= max_paisa]
        if category:
            items = [p for p in items if p.get("category") == category]
        items.sort(key=_score_popularity, reverse=True)
        return items[:limit]

    async def user_purchased_ids(self, user_id: str) -> list[str]:
        ids: list[str] = []
        for o in self._orders:
            if str(o.get("user")) == str(user_id):
                ids.extend(str(pid) for pid in o.get("productIds", []))
        return ids

    async def user_viewed(self, user_id: str, limit: int = 10) -> list[Product]:
        seen: list[str] = []
        for v in reversed(self._views):  # newest first
            if str(v.get("user")) == str(user_id):
                pid = str(v.get("product"))
                if pid not in seen:
                    seen.append(pid)
        products = [self._products[i] for i in seen if i in self._products]
        return products[:limit]


class MongoProductRepository:
    """MongoDB-backed repository (motor). Used in production."""

    def __init__(self, mongodb_uri: str) -> None:
        from motor.motor_asyncio import AsyncIOMotorClient

        self._client = AsyncIOMotorClient(mongodb_uri)
        self._db = self._client.get_default_database()

    @staticmethod
    def _norm(doc: dict[str, Any]) -> Product:
        """Normalize MongoDB document to JSON-serializable Product dict."""
        if not doc:
            return {}
        # Convert all nested ObjectIds and datetimes to JSON-serializable types
        normalized = _convert_for_json(doc)
        # Ensure top-level _id is string
        if "_id" in normalized:
            normalized["_id"] = str(normalized["_id"])
        return normalized

    async def list_active(self, limit: int = 200) -> list[Product]:
        cursor = self._db.products.find({"isActive": True}).limit(limit)
        return [self._norm(d) async for d in cursor]

    async def get(self, product_id: str) -> Optional[Product]:
        from bson import ObjectId

        try:
            doc = await self._db.products.find_one({"_id": ObjectId(product_id)})
        except Exception:
            return None
        return self._norm(doc) if doc else None

    async def get_many(self, ids: Sequence[str]) -> list[Product]:
        from bson import ObjectId

        oids = []
        for i in ids:
            try:
                oids.append(ObjectId(i))
            except Exception:
                continue
        cursor = self._db.products.find({"_id": {"$in": oids}})
        return [self._norm(d) async for d in cursor]

    async def search_text(self, query: str, limit: int = 10) -> list[Product]:
        cursor = self._db.products.find(
            {"isActive": True, "$text": {"$search": query}},
            {"score": {"$meta": "textScore"}},
        ).sort([("score", {"$meta": "textScore"})]).limit(limit)
        return [self._norm(d) async for d in cursor]

    async def trending(self, limit: int = 10) -> list[Product]:
        pipeline = [
            {"$match": {"isActive": True}},
            {"$addFields": {"_pop": {"$multiply": ["$rating", "$reviewCount"]}}},
            {"$sort": {"_pop": -1}},
            {"$limit": limit},
        ]
        return [self._norm(d) async for d in self._db.products.aggregate(pipeline)]

    async def by_budget(self, max_paisa: int, limit: int = 10, category: Optional[str] = None) -> list[Product]:
        match: dict[str, Any] = {"isActive": True, "price": {"$lte": max_paisa}}
        if category:
            match["category"] = category
        pipeline = [
            {"$match": match},
            {"$addFields": {"_pop": {"$multiply": ["$rating", "$reviewCount"]}}},
            {"$sort": {"_pop": -1}},
            {"$limit": limit},
        ]
        return [self._norm(d) async for d in self._db.products.aggregate(pipeline)]

    async def user_purchased_ids(self, user_id: str) -> list[str]:
        from bson import ObjectId

        try:
            uid = ObjectId(user_id)
        except Exception:
            return []
        ids: list[str] = []
        cursor = self._db.orders.find({"user": uid}, {"items.product": 1})
        async for o in cursor:
            for item in o.get("items", []):
                if item.get("product"):
                    ids.append(str(item["product"]))
        return ids

    async def user_viewed(self, user_id: str, limit: int = 10) -> list[Product]:
        from bson import ObjectId

        try:
            uid = ObjectId(user_id)
        except Exception:
            return []
        cursor = self._db.productviews.find({"user": uid}).sort("viewedAt", -1).limit(limit * 3)
        seen: list[str] = []
        async for v in cursor:
            pid = str(v.get("product"))
            if pid not in seen:
                seen.append(pid)
        return await self.get_many(seen[:limit])
