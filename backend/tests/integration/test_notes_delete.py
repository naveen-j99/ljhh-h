"""US-007 note deletion tests: DELETE /notes/{id} (AC-016, AC-017).

TC-005: deleting an owned note removes it from reading, listing and search.
TC-007: a user cannot delete a note owned by someone else, and that note stays intact.
TC-008: deleting a note id that does not exist is refused as not found.
TC-009: a note that is never sent to DELETE (the equivalent of cancelling the
confirmation) stays exactly as it was, still readable and still listed.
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


def test_tc005_delete_own_note_removes_it_everywhere(auth_client: TestClient) -> None:
    # The API has only a single `content` field for a note (no separate title), so the
    # case's title and content are combined into the one field the API accepts.
    content = "Grocery list: Milk, eggs, bread"

    created = auth_client.post("/notes", json={"content": content})
    assert created.status_code == 201, created.text
    note_id = created.json()["id"]

    deleted = auth_client.delete(f"/notes/{note_id}")
    assert deleted.status_code == 204, deleted.text

    fetched = auth_client.get(f"/notes/{note_id}")
    assert fetched.status_code == 404, fetched.text

    listed = auth_client.get("/notes")
    assert listed.status_code == 200, listed.text
    assert not any(note["id"] == note_id for note in listed.json())

    searched = auth_client.get("/notes/search", params={"query": "Grocery"})
    assert searched.status_code == 200, searched.text
    assert not any(note["id"] == note_id for note in searched.json())


def test_tc007_user_cannot_delete_another_users_note(client: TestClient) -> None:
    owner_email = f"alice-{secrets.token_hex(6)}@example.com"
    owner_pw = secrets.token_urlsafe(16)
    owner_headers = _register_and_login(client, owner_email, owner_pw)

    created = client.post("/notes", json={"content": "Private thoughts"}, headers=owner_headers)
    assert created.status_code == 201, created.text
    note_id = created.json()["id"]

    attacker_email = f"bob-{secrets.token_hex(6)}@example.com"
    attacker_pw = secrets.token_urlsafe(16)
    attacker_headers = _register_and_login(client, attacker_email, attacker_pw)

    delete_attempt = client.delete(f"/notes/{note_id}", headers=attacker_headers)
    assert delete_attempt.status_code == 404, delete_attempt.text

    owner_login = client.post("/auth/login", json={"email": owner_email, "password": owner_pw})
    assert owner_login.status_code == 200, owner_login.text
    owner_headers = {"Authorization": f"Bearer {owner_login.json()['token']}"}

    fetched = client.get(f"/notes/{note_id}", headers=owner_headers)
    assert fetched.status_code == 200, fetched.text
    assert fetched.json()["content"] == "Private thoughts"


def test_tc008_deleting_a_non_existent_note_is_refused(auth_client: TestClient) -> None:
    response = auth_client.delete("/notes/999999")

    assert response.status_code == 404, response.text


def test_tc009_note_remains_intact_when_delete_is_not_confirmed(auth_client: TestClient) -> None:
    content = "Meeting notes: Discuss Q3 plan"

    created = auth_client.post("/notes", json={"content": content})
    assert created.status_code == 201, created.text
    note_id = created.json()["id"]

    fetched = auth_client.get(f"/notes/{note_id}")
    assert fetched.status_code == 200, fetched.text
    assert fetched.json()["content"] == content

    listed = auth_client.get("/notes")
    assert listed.status_code == 200, listed.text
    assert any(note["id"] == note_id and note["content"] == content for note in listed.json())
