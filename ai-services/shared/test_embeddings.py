
import pytest

from shared.embeddings import HashingEmbedder, get_embedder


@pytest.mark.asyncio
async def test_hashing_embedder_has_default_dimension():
    embedder = HashingEmbedder()

    assert embedder.dim == 384
    assert embedder.name == "hashing"


@pytest.mark.asyncio
async def test_hashing_embedder_custom_dimension():
    embedder = HashingEmbedder(dim=128)

    assert embedder.dim == 128


@pytest.mark.asyncio
async def test_embed_returns_one_vector_per_text():
    embedder = HashingEmbedder(dim=64)

    results = await embedder.embed(
        [
            "wireless headphones",
            "gaming laptop",
            "office chair",
        ]
    )

    assert len(results) == 3
    assert all(len(vector) == 64 for vector in results)


@pytest.mark.asyncio
async def test_embedding_is_deterministic():
    embedder = HashingEmbedder(dim=64)

    first = await embedder.embed(["wireless headphones"])
    second = await embedder.embed(["wireless headphones"])

    assert first == second


@pytest.mark.asyncio
async def test_same_text_produces_identical_vectors():
    embedder = HashingEmbedder(dim=64)

    results = await embedder.embed(
        [
            "gaming laptop",
            "gaming laptop",
        ]
    )

    assert results[0] == results[1]


@pytest.mark.asyncio
async def test_different_text_can_produce_different_vectors():
    embedder = HashingEmbedder(dim=64)

    results = await embedder.embed(
        [
            "gaming laptop",
            "office chair",
        ]
    )

    assert results[0] != results[1]


@pytest.mark.asyncio
async def test_embedding_is_l2_normalized():
    embedder = HashingEmbedder(dim=64)

    results = await embedder.embed(["wireless headphones"])

    vector = results[0]

    norm = sum(x * x for x in vector) ** 0.5

    assert norm == pytest.approx(1.0)


@pytest.mark.asyncio
async def test_empty_text_returns_zero_vector():
    embedder = HashingEmbedder(dim=64)

    results = await embedder.embed([""])

    vector = results[0]

    assert len(vector) == 64
    assert all(value == 0.0 for value in vector)


@pytest.mark.asyncio
async def test_whitespace_text_returns_zero_vector():
    embedder = HashingEmbedder(dim=64)

    results = await embedder.embed(["   "])

    vector = results[0]

    assert len(vector) == 64
    assert all(value == 0.0 for value in vector)


@pytest.mark.asyncio
async def test_case_does_not_change_embedding():
    embedder = HashingEmbedder(dim=64)

    results = await embedder.embed(
        [
            "Wireless Headphones",
            "wireless headphones",
        ]
    )

    assert results[0] == results[1]


@pytest.mark.asyncio
async def test_token_order_does_not_change_embedding():
    embedder = HashingEmbedder(dim=64)

    results = await embedder.embed(
        [
            "wireless headphones",
            "headphones wireless",
        ]
    )

    assert results[0] == results[1]


@pytest.mark.asyncio
async def test_batch_and_single_embedding_are_consistent():
    embedder = HashingEmbedder(dim=64)

    single = await embedder.embed(["gaming laptop"])

    batch = await embedder.embed(
        [
            "gaming laptop",
            "office chair",
        ]
    )

    assert single[0] == batch[0]


@pytest.mark.asyncio
async def test_shared_tokens_create_positive_similarity():
    embedder = HashingEmbedder(dim=128)

    results = await embedder.embed(
        [
            "wireless headphones",
            "wireless speakers",
        ]
    )

    similarity = sum(a * b for a, b in zip(results[0], results[1]))

    assert similarity > 0.0


@pytest.mark.asyncio
async def test_unrelated_text_is_not_identical():
    embedder = HashingEmbedder(dim=128)

    results = await embedder.embed(
        [
            "wireless headphones",
            "office chair",
        ]
    )

    assert results[0] != results[1]


def test_get_embedder_hashing_provider():
    class Settings:
        embedding_provider = "hashing"

    embedder = get_embedder(Settings())

    assert isinstance(embedder, HashingEmbedder)
    assert embedder.name == "hashing"


def test_get_embedder_unknown_provider_falls_back_to_hashing():
    class Settings:
        embedding_provider = "unknown-provider"
        embedding_model = "unused"
        openai_api_key = None
        openai_embedding_model = "unused"

    embedder = get_embedder(Settings())

    assert isinstance(embedder, HashingEmbedder)
    assert embedder.name == "hashing"


def test_get_embedder_openai_without_key_falls_back_to_hashing():
    class Settings:
        embedding_provider = "openai"
        embedding_model = "unused"
        openai_api_key = None
        openai_embedding_model = "text-embedding-3-small"

    embedder = get_embedder(Settings())

    assert isinstance(embedder, HashingEmbedder)
    assert embedder.name == "hashing"


def test_get_embedder_sentence_transformers_failure_falls_back():
    class Settings:
        embedding_provider = "sentence-transformers"
        embedding_model = "all-MiniLM-L6-v2"
        openai_api_key = None
        openai_embedding_model = "text-embedding-3-small"

    embedder = get_embedder(Settings())

    assert isinstance(embedder, HashingEmbedder)
    assert embedder.name == "hashing"

