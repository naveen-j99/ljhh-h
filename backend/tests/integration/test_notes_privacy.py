"""US-004 cross-user note privacy tests: GET /notes, GET /notes/search and
GET /notes/{id} (AC-009, AC-010).

TC-041: listing notes returns only the signed-in user's own notes.
TC-042: searching notes returns only the signed-in user's own matches.
TC-044: requesting another user's note by id is refused.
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


def test_tc041_listing_notes_returns_only_the_signed_in_users_own_notes(
    client: TestClient,
) -> None:
    alice_email = f"alice-{secrets.token_hex(6)}@example.com"
    alice_pw = secrets.token_urlsafe(16)
    alice_headers = _register_and_login(client, alice_email, alice_pw)

    bob_email = f"bob-{secrets.token_hex(6)}@example.com"
    bob_pw = secrets.token_urlsafe(16)
    bob_headers = _register_and_login(client, bob_email, bob_pw)

    a1 = client.post("/notes", json={"content": "Grocery list"}, headers=alice_headers)
    assert a1.status_code == 201, a1.text
    a2 = client.post("/notes", json={"content": "Trip to Paris"}, headers=alice_headers)
    assert a2.status_code == 201, a2.text

    b1 = client.post("/notes", json={"content": "Budget 2026"}, headers=bob_headers)
    assert b1.status_code == 201, b1.text
    b2 = client.post("/notes", json={"content": "Paris trip planning"}, headers=bob_headers)
    assert b2.status_code == 201, b2.text

    listed = client.get("/notes", headers=alice_headers)

    assert listed.status_code == 200, listed.text
    contents = [note["content"] for note in listed.json()]

    assert "Grocery list" in contents
    assert "Trip to Paris" in contents
    assert "Budget 2026" not in contents
    assert "Paris trip planning" not in contents


def test_tc042_searching_notes_returns_only_the_signed_in_users_own_matches(
    client: TestClient,
) -> None:
    alice_email = f"alice-{secrets.token_hex(6)}@example.com"
    alice_pw = secrets.token_urlsafe(16)
    alice_headers = _register_and_login(client, alice_email, alice_pw)

    bob_email = f"bob-{secrets.token_hex(6)}@example.com"
    bob_pw = secrets.token_urlsafe(16)
    bob_headers = _register_and_login(client, bob_email, bob_pw)

    a2 = client.post("/notes", json={"content": "Trip to Paris"}, headers=alice_headers)
    assert a2.status_code == 201, a2.text

    b2 = client.post("/notes", json={"content": "Paris trip planning"}, headers=bob_headers)
    assert b2.status_code == 201, b2.text

    searched = client.get("/notes/search", params={"query": "Paris"}, headers=alice_headers)

    assert searched.status_code == 200, searched.text
    contents = [note["content"] for note in searched.json()]

    assert "Trip to Paris" in contents
    assert "Paris trip planning" not in contents


def test_tc044_requesting_another_users_note_by_id_is_refused(client: TestClient) -> None:
    alice_email = f"alice-{secrets.token_hex(6)}@example.com"
    alice_pw = secrets.token_urlsafe(16)
    alice_headers = _register_and_login(client, alice_email, alice_pw)

    content = "Grocery list"
    created = client.post("/notes", json={"content": content}, headers=alice_headers)
    assert created.status_code == 201, created.text
    note_id = created.json()["id"]

    bob_email = f"bob-{secrets.token_hex(6)}@example.com"
    bob_pw = secrets.token_urlsafe(16)
    bob_headers = _register_and_login(client, bob_email, bob_pw)

    attempt = client.get(f"/notes/{note_id}", headers=bob_headers)

    assert attempt.status_code == 404, attempt.text
    assert content not in attempt.text

    owner_fetch = client.get(f"/notes/{note_id}", headers=alice_headers)
    assert owner_fetch.status_code == 200, owner_fetch.text
    assert owner_fetch.json()["content"] == content
