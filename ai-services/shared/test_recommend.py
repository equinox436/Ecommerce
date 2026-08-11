
from shared.recommend import (
    build_profile,
    content_based,
    similar_products,
    pairwise_similarity,
)


def test_build_profile():
    history = [
        {
            "_id": "1",
            "name": "Gaming Laptop",
            "category": "Electronics",
            "tags": ["gaming", "laptop"],
            "rating": 4.5,
        },
        {
            "_id": "2",
            "name": "Wireless Mouse",
            "category": "Electronics",
            "tags": ["gaming", "mouse"],
            "rating": 4.2,
        },
    ]

    profile = build_profile(history)

    assert profile.categories["Electronics"] == 2
    assert profile.tags["gaming"] == 2
    assert profile.tags["laptop"] == 1
    assert profile.tags["mouse"] == 1
    assert profile.empty is False


def test_build_profile_empty():
    profile = build_profile([])

    assert profile.empty is True
    assert not profile.categories
    assert not profile.tags


def test_content_based_ranks_relevant_product_first():
    history = [
        {
            "_id": "history-1",
            "name": "Gaming Laptop",
            "category": "Electronics",
            "tags": ["gaming", "laptop"],
            "rating": 4.5,
        }
    ]

    candidates = [
        {
            "_id": "product-1",
            "name": "Gaming PC",
            "category": "Electronics",
            "tags": ["gaming", "computer"],
            "rating": 4.0,
        },
        {
            "_id": "product-2",
            "name": "Office Chair",
            "category": "Furniture",
            "tags": ["office", "chair"],
            "rating": 5.0,
        },
    ]

    results = content_based(
        history=history,
        candidates=candidates,
        limit=5,
    )

    assert len(results) == 1
    assert results[0]["_id"] == "product-1"


def test_content_based_excludes_products():
    history = [
        {
            "_id": "history-1",
            "category": "Electronics",
            "tags": ["laptop"],
            "rating": 4.0,
        }
    ]

    candidates = [
        {
            "_id": "product-1",
            "category": "Electronics",
            "tags": ["laptop"],
            "rating": 4.0,
        },
        {
            "_id": "product-2",
            "category": "Electronics",
            "tags": ["computer"],
            "rating": 4.0,
        },
    ]

    results = content_based(
        history=history,
        candidates=candidates,
        limit=5,
        exclude_ids=["product-1"],
    )

    assert len(results) == 1
    assert results[0]["_id"] == "product-2"


def test_content_based_respects_limit():
    history = [
        {
            "_id": "history-1",
            "category": "Electronics",
            "tags": ["laptop"],
            "rating": 4.0,
        }
    ]

    candidates = [
        {
            "_id": "product-1",
            "category": "Electronics",
            "tags": ["laptop"],
            "rating": 4.0,
        },
        {
            "_id": "product-2",
            "category": "Electronics",
            "tags": ["laptop"],
            "rating": 4.0,
        },
        {
            "_id": "product-3",
            "category": "Electronics",
            "tags": ["laptop"],
            "rating": 4.0,
        },
    ]

    results = content_based(
        history=history,
        candidates=candidates,
        limit=2,
    )

    assert len(results) == 2


def test_content_based_empty_history_uses_candidates():
    candidates = [
        {
            "_id": "product-1",
            "category": "Electronics",
            "tags": ["laptop"],
            "rating": 4.5,
        },
        {
            "_id": "product-2",
            "category": "Furniture",
            "tags": ["chair"],
            "rating": 4.0,
        },
    ]

    results = content_based(
        history=[],
        candidates=candidates,
        limit=2,
    )

    assert len(results) == 2
    assert results[0]["_id"] == "product-1"


def test_pairwise_similarity_category_and_tag():
    target = {
        "_id": "target",
        "category": "Electronics",
        "tags": ["gaming", "laptop"],
        "rating": 4.5,
    }

    candidate = {
        "_id": "candidate",
        "category": "Electronics",
        "tags": ["gaming", "mouse"],
        "rating": 4.0,
    }

    score = pairwise_similarity(target, candidate)

    # Category = 3
    # One shared tag = 1
    # Rating = 4.0 * 0.1 = 0.4
    # Total = 4.4
    assert score == 4.4


def test_similar_products_excludes_target():
    target = {
        "_id": "target",
        "category": "Electronics",
        "tags": ["gaming", "laptop"],
        "rating": 4.5,
    }

    candidates = [
        {
            "_id": "target",
            "category": "Electronics",
            "tags": ["gaming", "laptop"],
            "rating": 4.5,
        },
        {
            "_id": "similar",
            "category": "Electronics",
            "tags": ["gaming", "mouse"],
            "rating": 4.0,
        },
        {
            "_id": "different",
            "category": "Furniture",
            "tags": ["chair"],
            "rating": 5.0,
        },
    ]

    results = similar_products(
        target=target,
        candidates=candidates,
        limit=5,
    )

    result_ids = [product["_id"] for product in results]

    assert "target" not in result_ids
    assert "similar" in result_ids


def test_similar_products_ranks_similar_item_first():
    target = {
        "_id": "target",
        "category": "Electronics",
        "tags": ["gaming", "laptop"],
        "rating": 4.5,
    }

    candidates = [
        {
            "_id": "different",
            "category": "Furniture",
            "tags": ["chair"],
            "rating": 5.0,
        },
        {
            "_id": "similar",
            "category": "Electronics",
            "tags": ["gaming", "laptop"],
            "rating": 4.0,
        },
    ]

    results = similar_products(
        target=target,
        candidates=candidates,
        limit=5,
    )

    assert results[0]["_id"] == "similar"
