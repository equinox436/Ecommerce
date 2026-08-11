
import pytest

from shared.repository import InMemoryProductRepository


@pytest.fixture
def products():
    return [
        {
            "_id": "p1",
            "name": "Gaming Laptop",
            "description": "High performance laptop for gaming",
            "category": "Electronics",
            "tags": ["gaming", "laptop", "computer"],
            "price": 95000,
            "rating": 4.8,
            "reviewCount": 120,
            "isActive": True,
        },
        {
            "_id": "p2",
            "name": "Wireless Headphones",
            "description": "Bluetooth noise cancelling headphones",
            "category": "Electronics",
            "tags": ["audio", "wireless", "headphones"],
            "price": 15000,
            "rating": 4.6,
            "reviewCount": 200,
            "isActive": True,
        },
        {
            "_id": "p3",
            "name": "Office Chair",
            "description": "Ergonomic office chair",
            "category": "Furniture",
            "tags": ["office", "chair", "ergonomic"],
            "price": 25000,
            "rating": 4.3,
            "reviewCount": 80,
            "isActive": True,
        },
        {
            "_id": "p4",
            "name": "Old Laptop",
            "description": "Older laptop model",
            "category": "Electronics",
            "tags": ["laptop"],
            "price": 40000,
            "rating": 3.5,
            "reviewCount": 20,
            "isActive": False,
        },
    ]


@pytest.fixture
def repository(products):
    orders = [
        {
            "user": "user1",
            "productIds": ["p1", "p2"],
        },
        {
            "user": "user2",
            "productIds": ["p3"],
        },
    ]

    views = [
        {
            "user": "user1",
            "product": "p1",
            "at": 1,
        },
        {
            "user": "user1",
            "product": "p2",
            "at": 2,
        },
        {
            "user": "user1",
            "product": "p1",
            "at": 3,
        },
        {
            "user": "user2",
            "product": "p3",
            "at": 4,
        },
    ]

    return InMemoryProductRepository(
        products=products,
        orders=orders,
        views=views,
    )


@pytest.mark.asyncio
async def test_list_active_returns_only_active_products(repository):
    results = await repository.list_active()

    ids = [p["_id"] for p in results]

    assert "p1" in ids
    assert "p2" in ids
    assert "p3" in ids
    assert "p4" not in ids


@pytest.mark.asyncio
async def test_list_active_respects_limit(repository):
    results = await repository.list_active(limit=2)

    assert len(results) == 2


@pytest.mark.asyncio
async def test_get_existing_product(repository):
    product = await repository.get("p1")

    assert product is not None
    assert product["_id"] == "p1"
    assert product["name"] == "Gaming Laptop"


@pytest.mark.asyncio
async def test_get_missing_product(repository):
    product = await repository.get("does-not-exist")

    assert product is None


@pytest.mark.asyncio
async def test_get_inactive_product(repository):
    product = await repository.get("p4")

    assert product is not None
    assert product["_id"] == "p4"
    assert product["isActive"] is False


@pytest.mark.asyncio
async def test_get_many(repository):
    results = await repository.get_many(["p1", "p3"])

    ids = [p["_id"] for p in results]

    assert ids == ["p1", "p3"]


@pytest.mark.asyncio
async def test_get_many_ignores_missing_ids(repository):
    results = await repository.get_many(
        ["p1", "does-not-exist", "p2"]
    )

    ids = [p["_id"] for p in results]

    assert ids == ["p1", "p2"]


@pytest.mark.asyncio
async def test_search_text_matches_name(repository):
    results = await repository.search_text("gaming")

    assert len(results) == 1
    assert results[0]["_id"] == "p1"


@pytest.mark.asyncio
async def test_search_text_matches_description(repository):
    results = await repository.search_text("bluetooth")

    assert len(results) == 1
    assert results[0]["_id"] == "p2"


@pytest.mark.asyncio
async def test_search_text_matches_tags(repository):
    results = await repository.search_text("wireless")

    assert len(results) == 1
    assert results[0]["_id"] == "p2"


@pytest.mark.asyncio
async def test_search_text_is_case_insensitive(repository):
    results = await repository.search_text("GAMING")

    assert len(results) == 1
    assert results[0]["_id"] == "p1"


@pytest.mark.asyncio
async def test_search_text_excludes_inactive_products(repository):
    results = await repository.search_text("laptop")

    ids = [p["_id"] for p in results]

    assert "p1" in ids
    assert "p4" not in ids


@pytest.mark.asyncio
async def test_search_text_respects_limit(repository):
    results = await repository.search_text("laptop", limit=1)

    assert len(results) == 1


@pytest.mark.asyncio
async def test_trending_returns_active_products(repository):
    results = await repository.trending()

    ids = [p["_id"] for p in results]

    assert "p1" in ids
    assert "p2" in ids
    assert "p3" in ids
    assert "p4" not in ids


@pytest.mark.asyncio
async def test_trending_respects_limit(repository):
    results = await repository.trending(limit=2)

    assert len(results) == 2


@pytest.mark.asyncio
async def test_by_budget(repository):
    results = await repository.by_budget(
        max_paisa=30000,
        limit=10,
    )

    ids = [p["_id"] for p in results]

    assert "p2" in ids
    assert "p3" in ids
    assert "p1" not in ids


@pytest.mark.asyncio
async def test_by_budget_with_category(repository):
    results = await repository.by_budget(
        max_paisa=100000,
        limit=10,
        category="Electronics",
    )

    ids = [p["_id"] for p in results]

    assert "p1" in ids
    assert "p2" in ids
    assert "p3" not in ids


@pytest.mark.asyncio
async def test_by_budget_excludes_inactive_products(repository):
    results = await repository.by_budget(
        max_paisa=100000,
        limit=10,
    )

    ids = [p["_id"] for p in results]

    assert "p4" not in ids


@pytest.mark.asyncio
async def test_user_purchased_ids(repository):
    ids = await repository.user_purchased_ids("user1")

    assert ids == ["p1", "p2"]


@pytest.mark.asyncio
async def test_user_purchased_ids_unknown_user(repository):
    ids = await repository.user_purchased_ids("unknown-user")

    assert ids == []


@pytest.mark.asyncio
async def test_user_viewed_returns_newest_first(repository):
    results = await repository.user_viewed("user1")

    ids = [p["_id"] for p in results]

    # p1 was viewed most recently at timestamp 3.
    assert ids == ["p1", "p2"]


@pytest.mark.asyncio
async def test_user_viewed_removes_duplicates(repository):
    results = await repository.user_viewed("user1")

    ids = [p["_id"] for p in results]

    assert ids.count("p1") == 1


@pytest.mark.asyncio
async def test_user_viewed_respects_limit(repository):
    results = await repository.user_viewed(
        "user1",
        limit=1,
    )

    assert len(results) == 1
    assert results[0]["_id"] == "p1"


@pytest.mark.asyncio
async def test_user_viewed_unknown_user(repository):
    results = await repository.user_viewed("unknown-user")

    assert results == []

