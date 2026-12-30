import io
import json
import pytest
import app

@pytest.fixture
def client(monkeypatch):
    app.limits.clear()
    monkeypatch.setenv("OPENAI_API_KEY", "mock")
    monkeypatch.setenv("ENABLE_OPENAI", "1")
    return app.app.test_client()

def ask(c, origin="http://localhost", **extra):
    data = dict(question="When?", context="Launch ASAP", consent=True)
    data.update(extra)
    return c.post("/api/chat", json=data, headers={"Origin":origin})

def test_page(client):
    assert b"Ask BriefReady" in client.get("/").data
    assert client.get("/assistant.js").status_code == 200
    assert client.get("/p/4").status_code == 302

def test_free(client, monkeypatch):
    monkeypatch.delenv("ENABLE_OPENAI")
    assert not client.get("/health").json["chat"]
    assert ask(client).status_code == 503
    monkeypatch.setenv("ENABLE_OPENAI", "1")
    monkeypatch.delenv("OPENAI_API_KEY")
    assert ask(client).status_code == 503

def test_controls(client):
    assert ask(client, origin="https://example.org").status_code == 403
    assert ask(client, consent=False).status_code == 400
    assert ask(client, question=" ").status_code == 400
    assert ask(client, context="a"*20001).status_code == 400

def test_model(client,monkeypatch):
    def model(req,timeout):
        payload=json.loads(req.data)
        assert not payload["store"]
        assert json.loads(payload["input"]) == {"question":"When?","project":"Launch ASAP"}
        return io.BytesIO(b'{"output":[{"type":"message","content":[{"type":"output_text","text":"Ask for a date."}]}]}')
    monkeypatch.setattr(app,"urlopen",model)
    for i in range(8):
        assert ask(client).json == {"answer":"Ask for a date."}
    assert ask(client).status_code == 429

def test_timeout(client,monkeypatch):
    def model(*args,**kwargs):
        raise TimeoutError
    monkeypatch.setattr(app,"urlopen",model)
    assert ask(client).status_code == 502
