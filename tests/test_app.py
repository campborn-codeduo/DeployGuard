import pytest
from app import app, VERSION


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("DEMO_FAILURE", "0")
    app.config["TESTING"] = True

    with app.test_client() as client:
        yield client


def test_home_page(client):
    response = client.get("/")
    assert response.status_code == 200
    assert b"DeployGuard" in response.data


def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.get_json()["status"] == "healthy"


def test_version_endpoint(client):
    response = client.get("/api/version")
    assert response.status_code == 200
    assert response.get_json()["version"] == VERSION


def test_unhealthy_application(client, monkeypatch):
    monkeypatch.setenv("DEMO_FAILURE", "1")

    response = client.get("/health")

    assert response.status_code == 503
    assert response.get_json()["status"] == "unhealthy"


def test_invalid_endpoint(client):
    response = client.get("/invalid")
    assert response.status_code == 404