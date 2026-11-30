"""US-009 read note tests: GET /notes/{id} (AC-020).

TC-001: reading an owned note returns its complete plain-text content unaltered.
TC-002: a user cannot read another user's note; the response is a generic refusal
and leaks none of the note's content.
"""

import secrets

from fastapi.testclient import TestClient


def _register_and_login(client: TestClient, email: str, pw: str) -> dict[str, str]:
    """Registers a new user and signs them in, returning bearer headers for them."""
    register = client.post("/auth/register", json={"email": email, "password": pw})
    assert register.status_code == 201, register.text

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    return {"Authorization": f"Bearer {tok}"}


def test_tc001_fetch_full_content_of_an_owned_note(client: TestClient) -> None:
    email = f"alice-{secrets.token_hex(6)}@example.com"
    pw = secrets.token_urlsafe(16)
    headers = _register_and_login(client, email, pw)

    content = "Buy milk, eggs, bread and call mom at 5pm about dinner plans."
    created = client.post("/notes", json={"content": content}, headers=headers)
    assert created.status_code == 201, created.text
    note_id = created.json()["id"]

    fetched = client.get(f"/notes/{note_id}", headers=headers)

    assert fetched.status_code == 200, fetched.text
    assert fetched.json()["content"] == content


def test_tc002_reject_reading_another_users_note(client: TestClient) -> None:
    owner_email = f"bob-{secrets.token_hex(6)}@example.com"
    owner_pw = secrets.token_urlsafe(16)
    owner_headers = _register_and_login(client, owner_email, owner_pw)

    content = "Bob's private thoughts for today."
    created = client.post("/notes", json={"content": content}, headers=owner_headers)
    assert created.status_code == 201, created.text
    note_id = created.json()["id"]

    other_email = f"alice-{secrets.token_hex(6)}@example.com"
    other_pw = secrets.token_urlsafe(16)
    other_headers = _register_and_login(client, other_email, other_pw)

    attempt = client.get(f"/notes/{note_id}", headers=other_headers)

    assert attempt.status_code == 404, attempt.text
    assert content not in attempt.text

    owner_fetch = client.get(f"/notes/{note_id}", headers=owner_headers)
    assert owner_fetch.status_code == 200, owner_fetch.text
    assert owner_fetch.json()["content"] == content
