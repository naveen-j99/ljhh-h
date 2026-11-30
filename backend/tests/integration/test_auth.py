"""Sign-in, proved on the test database. Part of the scaffold's test kit.

The `auth_client` fixture (tests/conftest.py) signs in the same way, so a failure here
explains a failure in every test that uses it.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user
from app.seed import seed


def test_a_signed_in_user_reads_their_profile(auth_client: TestClient) -> None:
    response = auth_client.get("/auth/me")

    assert response.status_code == 200
    assert response.json()["role"] == USER_ROLE


def test_without_a_token_the_profile_is_refused(client: TestClient) -> None:
    assert client.get("/auth/me").status_code == 401


def _email() -> str:
    """A new address per test: the database may already hold users the app seeded."""
    return f"kit-{uuid4().hex[:12]}@example.com"


def test_a_wrong_password_is_refused(client: TestClient, db_session: Session) -> None:
    email = _email()
    ensure_user(db_session, email=email, password=secrets.token_urlsafe(), role=USER_ROLE)

    response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe()}
    )

    assert response.status_code == 401


def test_the_seed_makes_its_users_once(db_session: Session) -> None:
    settings = {
        "BOOTSTRAP_ADMIN_EMAIL": _email(),
        "BOOTSTRAP_ADMIN_PASSWORD": secrets.token_urlsafe(),
        "SMOKE_TEST_EMAIL": _email(),
        "SMOKE_TEST_PASSWORD": secrets.token_urlsafe(),
    }

    assert seed(db_session, settings) == 2
    assert seed(db_session, settings) == 0


def test_tc020_register_with_valid_email_and_password(client: TestClient) -> None:
    email = "newuser001@example.com"
    pw = secrets.token_urlsafe(16)

    response = client.post("/auth/register", json={"email": email, "password": pw})

    assert response.status_code == 201
    assert pw not in response.text

    login = client.post("/auth/login", json={"email": email, "password": pw})

    assert login.status_code == 200
    assert "token" in login.json()


def test_tc022_register_with_an_email_that_already_has_an_account(client: TestClient) -> None:
    email = "duplicate@example.com"
    first_pw = secrets.token_urlsafe(16)
    first = client.post("/auth/register", json={"email": email, "password": first_pw})
    assert first.status_code == 201

    second_pw = secrets.token_urlsafe(16)
    response = client.post("/auth/register", json={"email": email, "password": second_pw})

    assert response.status_code == 409
    body_text = response.text.lower()
    assert "already registered" in body_text
    # NFR-004: no other account detail (creation date, confirmation status, password
    # information) is revealed alongside the generic refusal.
    assert "confirm" not in body_text
    assert "creat" not in body_text
    assert "password" not in body_text


def test_tc024_register_with_an_invalid_email_format(client: TestClient) -> None:
    pw = secrets.token_urlsafe(16)

    response = client.post("/auth/register", json={"email": "not-an-email", "password": pw})

    assert response.status_code == 422
    assert "email" in response.text.lower()


def test_tc025_register_with_a_password_below_the_minimum_requirements(client: TestClient) -> None:
    response = client.post(
        "/auth/register", json={"email": "weakpass@example.com", "password": "123"}
    )

    assert response.status_code == 422
    assert "password" in response.text.lower()
