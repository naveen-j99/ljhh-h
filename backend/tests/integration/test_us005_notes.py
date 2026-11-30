"""US-005 note creation tests: POST /notes (AC-011, AC-012, AC-013).

TC-034: a signed-in user's new plain-text note is saved and appears at the top of
their notes list.
TC-036: creating a note without a session is refused and nothing is stored.
TC-037: saving a note with no content is rejected and nothing invalid is stored.
TC-039: formatting markup typed into a note is stored and returned as literal
plain text, never interpreted as rich text.
"""

from fastapi.testclient import TestClient


def test_tc034_create_note_with_plain_text_content_and_see_it_listed(
    auth_client: TestClient,
) -> None:
    content = "Pick up groceries after work"

    created = auth_client.post("/notes", json={"content": content})

    assert created.status_code == 201, created.text
    body = created.json()
    assert body["content"] == content
    assert body["id"]

    listed = auth_client.get("/notes")

    assert listed.status_code == 200, listed.text
    notes = listed.json()
    assert notes[0]["content"] == content
    assert notes[0]["id"] == body["id"]


def test_tc036_cannot_create_a_note_without_being_signed_in(client: TestClient) -> None:
    response = client.post("/notes", json={"content": "Unauthorized note attempt"})

    assert response.status_code == 401, response.text


def test_tc037_saving_a_note_with_no_content_is_rejected(auth_client: TestClient) -> None:
    before = auth_client.get("/notes")
    assert before.status_code == 200, before.text
    before_notes = before.json()

    response = auth_client.post("/notes", json={"content": ""})

    assert response.status_code == 422, response.text

    after = auth_client.get("/notes")
    assert after.status_code == 200, after.text
    after_notes = after.json()

    assert after_notes == before_notes
    assert not any(note["content"] == "" for note in after_notes)


def test_tc039_formatting_markup_is_stored_and_returned_as_plain_text(
    auth_client: TestClient,
) -> None:
    content = "**Bold text** and - bullet item"

    created = auth_client.post("/notes", json={"content": content})

    assert created.status_code == 201, created.text
    body = created.json()
    assert body["content"] == content
    note_id = body["id"]

    fetched = auth_client.get(f"/notes/{note_id}")

    assert fetched.status_code == 200, fetched.text
    assert fetched.json()["content"] == content
