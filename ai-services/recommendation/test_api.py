
import pytest
from fastapi.testclient import TestClient

from shared.repository import InMemoryProductRepository
from recommendation.app.main import app, get_repository


PRODUCTS = [
    {
        "_id": "p1",
        "name": "Gaming Laptop",
        "description": "High performance gaming laptop",
        "category": "Laptops",
        "tags": ["gaming", "computer", "electronics"],
        "price": 120000,
        "rating": 4.8,
        "reviewCount": 150,
        "isActive": True,
    },
    {
        "_id": "p2",
        "name": "Business Laptop",
        "description": "Laptop for office and business work",
        "category": "Laptops",
        "tags": ["business", "computer", "electronics"],
        "price": 90000,
        "rating": 4.5,
        "reviewCount": 100,
        "isActive": True,
    },
    {
        "_id": "p3",
        "name": "Wireless Headphones",
        "description": "Noise cancelling wireless headphones",
        "category": "Audio",
        "tags": ["wireless", "headphones", "electronics"],
        "price": 15000,
        "rating": 4.7,
        "reviewCount": 200,
        "isActive": True,
    },
    {
        "_id": "p4",
        "name": "Office Chair",
        "description": "Ergonomic office chair",
        "category": "Furniture",
        "tags": ["office", "chair", "ergonomic"],
        "price": 25000,
        "rating": 4.2,
        "reviewCount": 80,
        "isActive": True,
    },
    {
        "_id": "p5",
        "name": "Inactive Laptop",
        "description": "Inactive product",
        "category": "Laptops",
        "tags": ["gaming", "computer"],
        "price": 100000,
        "rating": 5.0,
        "reviewCount": 500,
        "isActive": False,
    },
]


@pytest.fixture
def repository():
    return InMemoryProductRepository(PRODUCTS)


@pytest.fixture
def client(repository):
    app.state.redis = None

    app.dependency_overrides[get_repository] = lambda: repository

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    app.state.redis = None


def test_recommend_requires_user_id(client):
    response = client.get("/recommend")

    assert response.status_code == 422


def test_recommend_returns_recommendations(client):
    response = client.get("/recommend?user_id=user1&limit=3")

    assert response.status_code == 200

    data = response.json()

    assert data["user_id"] == "user1"
    assert "recommendations" in data
    assert "strategy" in data
    assert data["stale"] is False


def test_recommend_respects_limit(client):
    response = client.get("/recommend?user_id=user1&limit=2")

    assert response.status_code == 200

    data = response.json()

    assert len(data["recommendations"]) <= 2


def test_recommend_rejects_invalid_limit(client):
    response = client.get("/recommend?user_id=user1&limit=0")

    assert response.status_code == 422


def test_recommend_rejects_limit_above_50(client):
    response = client.get("/recommend?user_id=user1&limit=51")

    assert response.status_code == 422


def test_similar_returns_similar_products(client):
    response = client.get("/similar/p1?limit=3")

    assert response.status_code == 200

    data = response.json()

    assert data["product_id"] == "p1"
    assert "similar" in data
    assert len(data["similar"]) <= 3


def test_similar_excludes_target_product(client):
    response = client.get("/similar/p1?limit=10")

    assert response.status_code == 200

    data = response.json()

    product_ids = [str(product["_id"]) for product in data["similar"]]

    assert "p1" not in product_ids


def test_similar_missing_product_returns_404(client):
    response = client.get("/similar/does-not-exist")

    assert response.status_code == 404
    assert response.json()["detail"] == "Product not found"


def test_similar_rejects_invalid_limit(client):
    response = client.get("/similar/p1?limit=0")

    assert response.status_code == 422


def test_trending_returns_products(client):
    response = client.get("/trending?limit=3")

    assert response.status_code == 200

    data = response.json()

    assert "trending" in data
    assert len(data["trending"]) <= 3


def test_trending_excludes_inactive_products(client):
    response = client.get("/trending?limit=10")

    assert response.status_code == 200

    data = response.json()

    product_ids = [str(product["_id"]) for product in data["trending"]]

    assert "p5" not in product_ids


def test_trending_respects_limit(client):
    response = client.get("/trending?limit=2")

    assert response.status_code == 200

    data = response.json()

    assert len(data["trending"]) <= 2


def test_recently_viewed_returns_products(client):
    views = [
        {"user": "user1", "product": "p1", "at": 1},
        {"user": "user1", "product": "p3", "at": 2},
    ]

    repository = InMemoryProductRepository(PRODUCTS, views=views)

    app.dependency_overrides[get_repository] = lambda: repository

    response = client.get("/recently-viewed?user_id=user1&limit=10")

    assert response.status_code == 200

    data = response.json()

    assert data["user_id"] == "user1"
    assert "products" in data
    assert len(data["products"]) == 2

    


def test_recently_viewed_respects_limit(client):
    views = [
        {"user": "user1", "product": "p1", "at": 1},
        {"user": "user1", "product": "p2", "at": 2},
        {"user": "user1", "product": "p3", "at": 3},
    ]

    repository = InMemoryProductRepository(PRODUCTS, views=views)

    app.dependency_overrides[get_repository] = lambda: repository

    response = client.get("/recently-viewed?user_id=user1&limit=2")

    assert response.status_code == 200

    data = response.json()

    assert len(data["products"]) == 2


def test_recently_viewed_requires_user_id(client):
    response = client.get("/recently-viewed")

    assert response.status_code == 422


def test_health_endpoint(client):
    response = client.get("/health")

    assert response.status_code == 200

    data = response.json()

    assert isinstance(data, dict)

