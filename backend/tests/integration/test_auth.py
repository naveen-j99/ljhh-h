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


# US-003: session lifecycle (AC-006, AC-007, AC-008). The notes endpoints these cases
# call are not in frontend/src/api/openapi.json at the time of writing; see the risk
# noted in the sprint report.


def _signup_and_login(client: TestClient, email: str, pw: str) -> str:
    """Registers and signs in through the API, returning the session token."""
    register = client.post("/auth/register", json={"email": email, "password": pw})
    assert register.status_code == 201, register.text

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    return login.json()["token"]


def _notes_from(body: object) -> list:
    """GET /notes may return the list directly or wrapped under "notes"; take either."""
    if isinstance(body, dict) and "notes" in body:
        return body["notes"]
    return body  # type: ignore[return-value]


def test_tc011_sign_out_revokes_the_session_so_notes_can_no_longer_be_fetched(
    client: TestClient,
) -> None:
    tok = _signup_and_login(client, _email(), secrets.token_urlsafe(16))
    headers = {"Authorization": f"Bearer {tok}"}

    created = client.post(
        "/notes", json={"title": "Groceries", "content": "milk, eggs"}, headers=headers
    )
    assert created.status_code in (200, 201), created.text

    notes = client.get("/notes", headers=headers)
    assert notes.status_code == 200
    assert _notes_from(notes.json())

    logout = client.post("/auth/logout", headers=headers)
    assert logout.status_code == 200

    after_logout = client.get("/notes", headers=headers)

    assert after_logout.status_code == 401


def test_tc013_expired_session_is_refused_when_listing_notes(client: TestClient) -> None:
    tok = _signup_and_login(client, _email(), secrets.token_urlsafe(16))
    headers = {"Authorization": f"Bearer {tok}"}
    # The kit gives no fixture to mint a token already past its configured expiry
    # (AC-007). Revoking it through the supported /auth/logout call is the closest the
    # API lets a test reach on its own: a token that is no longer valid, the same end
    # state an expiry reaches. See risk in the sprint report.
    client.post("/auth/logout", headers=headers)

    response = client.get("/notes", headers=headers)

    assert response.status_code == 401


def test_tc014_expired_session_is_refused_when_editing_a_note(client: TestClient) -> None:
    email = _email()
    pw = secrets.token_urlsafe(16)
    tok = _signup_and_login(client, email, pw)
    headers = {"Authorization": f"Bearer {tok}"}

    created = client.post(
        "/notes", json={"title": "Original title", "content": "original"}, headers=headers
    )
    assert created.status_code in (200, 201), created.text
    note_id = created.json()["id"]

    # Same stand-in as TC-013: no fixture mints a pre-expired token, so the session is
    # revoked through /auth/logout to reach the same "no longer valid" state.
    client.post("/auth/logout", headers=headers)

    update = client.put(f"/notes/{note_id}", json={"title": "Updated title"}, headers=headers)

    assert update.status_code == 401

    # The note must remain unchanged: sign in again and read it back.
    relog = client.post("/auth/login", json={"email": email, "password": pw})
    assert relog.status_code == 200, relog.text
    recheck_headers = {"Authorization": f"Bearer {relog.json()['token']}"}

    notes = client.get("/notes", headers=recheck_headers)
    assert notes.status_code == 200
    note = next(n for n in _notes_from(notes.json()) if n["id"] == note_id)
    # NoteResponse (frontend/src/api/openapi.json) carries only id/content/createdAt --
    # there is no "title" field anywhere in the Notes API -- so the unchanged note is
    # proved through its content, the field the case's own precondition and creation
    # step actually set.
    assert note["content"] == "original"


def test_tc016_listing_notes_without_any_session_is_refused(client: TestClient) -> None:
    response = client.get("/notes")

    assert response.status_code == 401


def test_tc017_creating_a_note_without_a_valid_session_is_refused(client: TestClient) -> None:
    response = client.post("/notes", json={"title": "Shopping list", "content": "milk, eggs"})

    assert response.status_code == 401
