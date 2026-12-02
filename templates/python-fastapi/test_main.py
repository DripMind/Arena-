"""Tests du template FastAPI — exécutables avec `pytest -q`."""

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_root_returns_ok() -> None:
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_create_item_validates_payload() -> None:
    response = client.post("/items", json={"name": "widget", "quantity": 3})
    assert response.status_code == 201
    assert response.json()["created"] == {"name": "widget", "quantity": 3}


def test_create_item_rejects_invalid_payload() -> None:
    response = client.post("/items", json={"quantity": "not-a-number"})
    assert response.status_code == 422
