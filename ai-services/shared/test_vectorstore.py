
import pytest

from shared.vectorstore import InMemoryVectorStore, VectorPoint


@pytest.fixture
def store():
    return InMemoryVectorStore()


@pytest.mark.asyncio
async def test_new_store_is_empty(store):
    count = await store.count()

    assert count == 0


@pytest.mark.asyncio
async def test_ensure_collection_sets_dimension(store):
    await store.ensure_collection(3)

    assert store._dim == 3


@pytest.mark.asyncio
async def test_upsert_adds_points(store):
    points = [
        VectorPoint(
            id="p1",
            vector=[1.0, 0.0],
            payload={"name": "Product A"},
        ),
        VectorPoint(
            id="p2",
            vector=[0.0, 1.0],
            payload={"name": "Product B"},
        ),
    ]

    await store.upsert(points)

    assert await store.count() == 2


@pytest.mark.asyncio
async def test_upsert_can_update_existing_point(store):
    await store.upsert(
        [
            VectorPoint(
                id="p1",
                vector=[1.0, 0.0],
                payload={"name": "Original"},
            )
        ]
    )

    await store.upsert(
        [
            VectorPoint(
                id="p1",
                vector=[0.0, 1.0],
                payload={"name": "Updated"},
            )
        ]
    )

    assert await store.count() == 1

    results = await store.search(
        vector=[0.0, 1.0],
        limit=1,
    )

    assert results[0].id == "p1"
    assert results[0].payload["name"] == "Updated"


@pytest.mark.asyncio
async def test_search_ranks_most_similar_vector_first(store):
    await store.upsert(
        [
            VectorPoint(
                id="exact",
                vector=[1.0, 0.0],
                payload={"name": "Exact Match"},
            ),
            VectorPoint(
                id="orthogonal",
                vector=[0.0, 1.0],
                payload={"name": "Orthogonal"},
            ),
            VectorPoint(
                id="opposite",
                vector=[-1.0, 0.0],
                payload={"name": "Opposite"},
            ),
        ]
    )

    results = await store.search(
        vector=[1.0, 0.0],
        limit=3,
    )

    assert len(results) == 3
    assert results[0].id == "exact"
    assert results[1].id == "orthogonal"
    assert results[2].id == "opposite"


@pytest.mark.asyncio
async def test_search_returns_correct_cosine_scores(store):
    await store.upsert(
        [
            VectorPoint(
                id="same",
                vector=[1.0, 0.0],
            ),
            VectorPoint(
                id="orthogonal",
                vector=[0.0, 1.0],
            ),
            VectorPoint(
                id="opposite",
                vector=[-1.0, 0.0],
            ),
        ]
    )

    results = await store.search(
        vector=[1.0, 0.0],
        limit=3,
    )

    scores = {result.id: result.score for result in results}

    assert scores["same"] == pytest.approx(1.0)
    assert scores["orthogonal"] == pytest.approx(0.0)
    assert scores["opposite"] == pytest.approx(-1.0)


@pytest.mark.asyncio
async def test_search_respects_limit(store):
    await store.upsert(
        [
            VectorPoint(id="p1", vector=[1.0, 0.0]),
            VectorPoint(id="p2", vector=[0.9, 0.1]),
            VectorPoint(id="p3", vector=[0.8, 0.2]),
            VectorPoint(id="p4", vector=[0.7, 0.3]),
        ]
    )

    results = await store.search(
        vector=[1.0, 0.0],
        limit=2,
    )

    assert len(results) == 2


@pytest.mark.asyncio
async def test_search_empty_store_returns_empty_list(store):
    results = await store.search(
        vector=[1.0, 0.0],
        limit=5,
    )

    assert results == []


@pytest.mark.asyncio
async def test_search_preserves_payload(store):
    payload = {
        "product_id": "p123",
        "name": "Wireless Headphones",
        "category": "Electronics",
    }

    await store.upsert(
        [
            VectorPoint(
                id="p123",
                vector=[1.0, 0.0],
                payload=payload,
            )
        ]
    )

    results = await store.search(
        vector=[1.0, 0.0],
        limit=1,
    )

    assert results[0].payload == payload


@pytest.mark.asyncio
async def test_upsert_multiple_points(store):
    points = [
        VectorPoint(
            id=f"product-{i}",
            vector=[float(i), 1.0],
            payload={"index": i},
        )
        for i in range(10)
    ]

    await store.upsert(points)

    assert await store.count() == 10


@pytest.mark.asyncio
async def test_search_with_different_vector_directions(store):
    await store.upsert(
        [
            VectorPoint(
                id="x",
                vector=[1.0, 0.0],
            ),
            VectorPoint(
                id="y",
                vector=[0.0, 1.0],
            ),
        ]
    )

    results = await store.search(
        vector=[0.0, 1.0],
        limit=2,
    )

    assert results[0].id == "y"
    assert results[1].id == "x"


@pytest.mark.asyncio
async def test_zero_vector_does_not_crash(store):
    await store.upsert(
        [
            VectorPoint(
                id="p1",
                vector=[0.0, 0.0],
            )
        ]
    )

    results = await store.search(
        vector=[0.0, 0.0],
        limit=1,
    )

    assert len(results) == 1
    assert results[0].id == "p1"
    assert results[0].score == pytest.approx(0.0)

