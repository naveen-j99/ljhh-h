"""US-006 note edit tests: PUT /notes/{id} (AC-014, AC-015).

TC-051: saving new content to a note updates the stored content, returned on
the next read.
TC-053: a user cannot update a note they do not own; its content is unchanged.
TC-055: without an explicit update call, a note's stored content does not
change between reads.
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


def test_tc051_update_note_content_and_verify_it_persists(auth_client: TestClient) -> None:
    content = "Buy milk"
    created = auth_client.post("/notes", json={"content": content})
    assert created.status_code == 201, created.text
    note_id = created.json()["id"]

    new_content = "Buy almond milk and eggs"
    updated = auth_client.put(f"/notes/{note_id}", json={"content": new_content})

    assert updated.status_code == 200, updated.text
    assert updated.json()["content"] == new_content

    fetched = auth_client.get(f"/notes/{note_id}")

    assert fetched.status_code == 200, fetched.text
    assert fetched.json()["content"] == new_content


def test_tc053_cannot_edit_a_note_owned_by_another_user(client: TestClient) -> None:
    alice_email = f"alice-{secrets.token_hex(6)}@example.com"
    alice_pw = secrets.token_urlsafe(16)
    alice_headers = _register_and_login(client, alice_email, alice_pw)

    content = "Private thoughts"
    created = client.post("/notes", json={"content": content}, headers=alice_headers)
    assert created.status_code == 201, created.text
    note_id = created.json()["id"]

    bob_email = f"bob-{secrets.token_hex(6)}@example.com"
    bob_pw = secrets.token_urlsafe(16)
    bob_headers = _register_and_login(client, bob_email, bob_pw)

    attempt = client.put(
        f"/notes/{note_id}", json={"content": "Hacked content"}, headers=bob_headers
    )

    assert attempt.status_code == 404, attempt.text
    assert "Hacked content" not in attempt.text

    owner_fetch = client.get(f"/notes/{note_id}", headers=alice_headers)

    assert owner_fetch.status_code == 200, owner_fetch.text
    assert owner_fetch.json()["content"] == content


def test_tc055_note_content_unchanged_without_an_update_call(auth_client: TestClient) -> None:
    content = "Draft text"
    created = auth_client.post("/notes", json={"content": content})
    assert created.status_code == 201, created.text
    note_id = created.json()["id"]

    first = auth_client.get(f"/notes/{note_id}")

    assert first.status_code == 200, first.text
    assert first.json()["content"] == content

    second = auth_client.get(f"/notes/{note_id}")

    assert second.status_code == 200, second.text
    assert second.json()["content"] == content
