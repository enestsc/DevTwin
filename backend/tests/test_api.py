import pytest
from fastapi.testclient import TestClient

from config import Settings
from main import create_app


class FakeChain:
    def __init__(self, error=None):
        self.calls = []
        self.error = error

    def invoke(self, payload):
        self.calls.append(payload)
        if self.error:
            raise self.error
        return f"answer to {payload['question']}"


@pytest.fixture
def make_client(tmp_path):
    def make(chain=None, key="test-key", **overrides):
        chain = chain or FakeChain()
        settings = Settings(groq_api_key=key, database_url=f"sqlite:///{tmp_path}/t.db", **overrides)
        client = TestClient(create_app(settings, chain_factory=lambda _: chain))
        client.chain = chain
        return client

    return make


def test_chat_answers_and_stores_history(make_client):
    client = make_client()
    res = client.post("/chat", json={"message": "  hello  ", "language": "de"})
    assert res.status_code == 200
    assert res.json() == {"answer": "answer to hello"}
    assert client.chain.calls == [{"question": "hello", "language": "de"}]
    assert [h["user_query"] for h in client.get("/history").json()] == ["hello"]


def test_history_is_newest_first_and_limited(make_client):
    client = make_client()
    for question in ("first", "second", "third"):
        client.post("/chat", json={"message": question})
    assert [h["user_query"] for h in client.get("/history?limit=2").json()] == ["third", "second"]
    assert client.get("/history?limit=0").status_code == 422


@pytest.mark.parametrize(
    "body",
    [
        {"message": ""},
        {"message": "   "},
        {"message": "x" * 2001},
        {"message": "hi", "language": "xx"},
        {"message": "hi", "language": "en|tr"},
    ],
)
def test_invalid_requests_never_reach_the_model(make_client, body):
    client = make_client()
    assert client.post("/chat", json=body).status_code == 422
    assert client.chain.calls == []


def test_missing_api_key_is_a_clear_503(make_client):
    client = make_client(key="")
    res = client.post("/chat", json={"message": "hi"})
    assert res.status_code == 503
    assert "GROQ_API_KEY" in res.json()["detail"]
    assert client.get("/health").json() == {"status": "ok", "llm_configured": False}


def test_model_errors_are_not_leaked_or_stored(make_client):
    client = make_client(FakeChain(error=RuntimeError("secret gsk_123")))
    res = client.post("/chat", json={"message": "hi"})
    assert res.status_code == 502
    assert "gsk_123" not in res.text
    assert client.get("/history").json() == []


def test_cors_allows_only_configured_origins(make_client):
    client = make_client(cors_origins=["http://localhost:3000"])
    ok = client.get("/health", headers={"Origin": "http://localhost:3000"})
    other = client.get("/health", headers={"Origin": "http://evil.example"})
    assert ok.headers["access-control-allow-origin"] == "http://localhost:3000"
    assert "access-control-allow-origin" not in other.headers


def test_cors_preflight_allows_the_browser_post(make_client):
    res = make_client(cors_origins=["http://localhost:3000"]).options(
        "/chat",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert res.status_code == 200
    assert res.headers["access-control-allow-origin"] == "http://localhost:3000"
