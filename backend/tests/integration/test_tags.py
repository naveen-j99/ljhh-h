"""US-011 tag organisation tests: GET /tags, POST /notes/{id}/tags and
DELETE /notes/{id}/tags/{tag_id} (AC-024, AC-025, AC-026).

TC-056: adding a single tag to a note saves and shows it.
TC-057: adding multiple tags to a note shows them all.
TC-059: a user cannot add a tag to another user's note.
TC-060: filtering notes by tag returns only matching notes.
TC-062: filtering by an unused tag returns an empty list.
TC-063: filtering by tag excludes another user's notes with the same tag name.
TC-064: removing a tag from a note unfiles it from the note and the filter.
TC-066: a user cannot remove a tag from another user's note.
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


def test_tc056_add_a_single_tag_to_a_note(auth_client: TestClient) -> None:
    note = auth_client.post("/notes", json={"content": "Milk, eggs, bread"})
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]

    added = auth_client.post(f"/notes/{note_id}/tags", json={"name": "groceries"})
    assert added.status_code == 201, added.text
    added_names = [tag["name"] for tag in added.json()["tags"]]
    assert "groceries" in added_names

    fetched = auth_client.get(f"/notes/{note_id}")
    assert fetched.status_code == 200, fetched.text
    fetched_names = [tag["name"] for tag in fetched.json()["tags"]]
    assert "groceries" in fetched_names


def test_tc057_add_multiple_tags_to_a_note(auth_client: TestClient) -> None:
    note = auth_client.post("/notes", json={"content": "Trip notes"})
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]

    added_travel = auth_client.post(f"/notes/{note_id}/tags", json={"name": "travel"})
    assert added_travel.status_code == 201, added_travel.text
    travel_names = [tag["name"] for tag in added_travel.json()["tags"]]
    assert "travel" in travel_names

    added_2027 = auth_client.post(f"/notes/{note_id}/tags", json={"name": "2027"})
    assert added_2027.status_code == 201, added_2027.text
    names_after_both = [tag["name"] for tag in added_2027.json()["tags"]]
    assert "2027" in names_after_both

    fetched = auth_client.get(f"/notes/{note_id}")
    assert fetched.status_code == 200, fetched.text
    fetched_names = [tag["name"] for tag in fetched.json()["tags"]]
    assert "travel" in fetched_names
    assert "2027" in fetched_names


def test_tc059_cannot_add_a_tag_to_another_users_note(client: TestClient) -> None:
    mia_email = f"mia-{secrets.token_hex(6)}@example.com"
    mia_pw = secrets.token_urlsafe(16)
    mia_headers = _register_and_login(client, mia_email, mia_pw)

    noah_email = f"noah-{secrets.token_hex(6)}@example.com"
    noah_pw = secrets.token_urlsafe(16)
    noah_headers = _register_and_login(client, noah_email, noah_pw)

    note = client.post("/notes", json={"content": "Milk, eggs, bread"}, headers=mia_headers)
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]

    tagged = client.post(f"/notes/{note_id}/tags", json={"name": "groceries"}, headers=mia_headers)
    assert tagged.status_code == 201, tagged.text

    attempt = client.post(f"/notes/{note_id}/tags", json={"name": "hack"}, headers=noah_headers)
    assert attempt.status_code == 404, attempt.text

    fetched = client.get(f"/notes/{note_id}", headers=mia_headers)
    assert fetched.status_code == 200, fetched.text
    names = [tag["name"] for tag in fetched.json()["tags"]]
    assert names == ["groceries"]


def test_tc060_filter_notes_by_tag_returns_only_matching_notes(
    auth_client: TestClient,
) -> None:
    note_100 = auth_client.post("/notes", json={"content": "Milk, eggs, bread"})
    assert note_100.status_code == 201, note_100.text
    note_100_id = note_100.json()["id"]

    tagged = auth_client.post(f"/notes/{note_100_id}/tags", json={"name": "groceries"})
    assert tagged.status_code == 201, tagged.text

    note_102 = auth_client.post("/notes", json={"content": "Work log"})
    assert note_102.status_code == 201, note_102.text
    note_102_id = note_102.json()["id"]

    listed = auth_client.get("/notes", params={"tag": "groceries"})
    assert listed.status_code == 200, listed.text
    ids = [note["id"] for note in listed.json()]
    assert note_100_id in ids
    assert note_102_id not in ids


def test_tc062_filter_by_an_unused_tag_returns_an_empty_list(
    auth_client: TestClient,
) -> None:
    listed = auth_client.get("/notes", params={"tag": "archive"})
    assert listed.status_code == 200, listed.text
    assert listed.json() == []


def test_tc063_filtering_by_tag_excludes_another_users_notes_with_same_tag_name(
    client: TestClient,
) -> None:
    mia_email = f"mia-{secrets.token_hex(6)}@example.com"
    mia_pw = secrets.token_urlsafe(16)
    mia_headers = _register_and_login(client, mia_email, mia_pw)

    noah_email = f"noah-{secrets.token_hex(6)}@example.com"
    noah_pw = secrets.token_urlsafe(16)
    noah_headers = _register_and_login(client, noah_email, noah_pw)

    note_100 = client.post("/notes", json={"content": "Milk, eggs, bread"}, headers=mia_headers)
    assert note_100.status_code == 201, note_100.text
    note_100_id = note_100.json()["id"]
    tagged_100 = client.post(
        f"/notes/{note_100_id}/tags", json={"name": "groceries"}, headers=mia_headers
    )
    assert tagged_100.status_code == 201, tagged_100.text

    note_103 = client.post("/notes", json={"content": "Noah's shopping"}, headers=noah_headers)
    assert note_103.status_code == 201, note_103.text
    note_103_id = note_103.json()["id"]

    tagged_103 = client.post(
        f"/notes/{note_103_id}/tags", json={"name": "groceries"}, headers=noah_headers
    )
    assert tagged_103.status_code == 201, tagged_103.text
    tagged_103_names = [tag["name"] for tag in tagged_103.json()["tags"]]
    assert "groceries" in tagged_103_names

    mia_listed = client.get("/notes", params={"tag": "groceries"}, headers=mia_headers)
    assert mia_listed.status_code == 200, mia_listed.text
    mia_ids = [note["id"] for note in mia_listed.json()]
    assert note_100_id in mia_ids
    assert note_103_id not in mia_ids

    noah_listed = client.get("/notes", params={"tag": "groceries"}, headers=noah_headers)
    assert noah_listed.status_code == 200, noah_listed.text
    noah_ids = [note["id"] for note in noah_listed.json()]
    assert note_103_id in noah_ids
    assert note_100_id not in noah_ids


def test_tc064_remove_a_tag_from_a_note(auth_client: TestClient) -> None:
    note = auth_client.post("/notes", json={"content": "Milk, eggs, bread"})
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]

    tagged = auth_client.post(f"/notes/{note_id}/tags", json={"name": "groceries"})
    assert tagged.status_code == 201, tagged.text
    tag_id = tagged.json()["tags"][0]["id"]

    removed = auth_client.delete(f"/notes/{note_id}/tags/{tag_id}")
    assert removed.status_code == 200, removed.text
    removed_names = [tag["name"] for tag in removed.json()["tags"]]
    assert "groceries" not in removed_names

    fetched = auth_client.get(f"/notes/{note_id}")
    assert fetched.status_code == 200, fetched.text
    fetched_names = [tag["name"] for tag in fetched.json()["tags"]]
    assert "groceries" not in fetched_names

    listed = auth_client.get("/notes", params={"tag": "groceries"})
    assert listed.status_code == 200, listed.text
    ids = [note["id"] for note in listed.json()]
    assert note_id not in ids


def test_tc066_cannot_remove_a_tag_from_another_users_note(client: TestClient) -> None:
    mia_email = f"mia-{secrets.token_hex(6)}@example.com"
    mia_pw = secrets.token_urlsafe(16)
    mia_headers = _register_and_login(client, mia_email, mia_pw)

    noah_email = f"noah-{secrets.token_hex(6)}@example.com"
    noah_pw = secrets.token_urlsafe(16)
    noah_headers = _register_and_login(client, noah_email, noah_pw)

    note = client.post("/notes", json={"content": "Trip notes"}, headers=mia_headers)
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]

    tagged = client.post(f"/notes/{note_id}/tags", json={"name": "travel"}, headers=mia_headers)
    assert tagged.status_code == 201, tagged.text
    tag_id = tagged.json()["tags"][0]["id"]

    attempt = client.delete(f"/notes/{note_id}/tags/{tag_id}", headers=noah_headers)
    assert attempt.status_code == 404, attempt.text

    fetched = client.get(f"/notes/{note_id}", headers=mia_headers)
    assert fetched.status_code == 200, fetched.text
    names = [tag["name"] for tag in fetched.json()["tags"]]
    assert "travel" in names
