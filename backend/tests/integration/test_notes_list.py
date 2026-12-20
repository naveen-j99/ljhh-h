"""US-008 notes listing tests: GET /notes (AC-018, AC-019).

TC-046: the list orders notes most recently updated first, each showing enough
content to identify it.
TC-047: updating a note moves it to the top of the list, proving the order
reflects the latest update time rather than creation time.
TC-049: a user with no notes gets back an empty list, not an error.
"""

from fastapi.testclient import TestClient


def test_tc046_list_returns_notes_most_recently_updated_first(
    auth_client: TestClient,
) -> None:
    n1 = auth_client.post("/notes", json={"content": "Grocery list"})
    assert n1.status_code == 201, n1.text
    n2 = auth_client.post("/notes", json={"content": "Meeting notes"})
    assert n2.status_code == 201, n2.text
    n3 = auth_client.post("/notes", json={"content": "Ideas for project"})
    assert n3.status_code == 201, n3.text

    n1_id, n2_id, n3_id = n1.json()["id"], n2.json()["id"], n3.json()["id"]

    # Touch the notes in the order that should end up oldest-updated to
    # newest-updated: N1, then N3, then N2.
    update_n1 = auth_client.put(f"/notes/{n1_id}", json={"content": "Grocery list"})
    assert update_n1.status_code == 200, update_n1.text
    update_n3 = auth_client.put(f"/notes/{n3_id}", json={"content": "Ideas for project"})
    assert update_n3.status_code == 200, update_n3.text
    update_n2 = auth_client.put(f"/notes/{n2_id}", json={"content": "Meeting notes"})
    assert update_n2.status_code == 200, update_n2.text

    listed = auth_client.get("/notes")

    assert listed.status_code == 200, listed.text
    body = listed.json()
    ids_in_order = [note["id"] for note in body]
    assert ids_in_order == [n2_id, n3_id, n1_id]
    contents_by_id = {note["id"]: note["content"] for note in body}
    assert contents_by_id[n1_id] == "Grocery list"
    assert contents_by_id[n2_id] == "Meeting notes"
    assert contents_by_id[n3_id] == "Ideas for project"


def test_tc047_updating_a_note_moves_it_to_the_top_of_the_list(
    auth_client: TestClient,
) -> None:
    n1 = auth_client.post("/notes", json={"content": "Grocery list"})
    assert n1.status_code == 201, n1.text
    n2 = auth_client.post("/notes", json={"content": "Meeting notes"})
    assert n2.status_code == 201, n2.text
    n3 = auth_client.post("/notes", json={"content": "Ideas for project"})
    assert n3.status_code == 201, n3.text

    n1_id, n2_id, n3_id = n1.json()["id"], n2.json()["id"], n3.json()["id"]

    # Establish the starting order N2, N3, N1 by touching them in that order,
    # oldest update first.
    first_touch = auth_client.put(f"/notes/{n1_id}", json={"content": "Grocery list"})
    assert first_touch.status_code == 200, first_touch.text
    second_touch = auth_client.put(f"/notes/{n3_id}", json={"content": "Ideas for project"})
    assert second_touch.status_code == 200, second_touch.text
    third_touch = auth_client.put(f"/notes/{n2_id}", json={"content": "Meeting notes"})
    assert third_touch.status_code == 200, third_touch.text

    before = auth_client.get("/notes")
    assert before.status_code == 200, before.text
    assert [note["id"] for note in before.json()] == [n2_id, n3_id, n1_id]

    updated = auth_client.put(f"/notes/{n1_id}", json={"content": "Grocery list - add milk"})
    assert updated.status_code == 200, updated.text
    assert updated.json()["content"] == "Grocery list - add milk"

    after = auth_client.get("/notes")
    assert after.status_code == 200, after.text
    assert [note["id"] for note in after.json()] == [n1_id, n2_id, n3_id]
    contents_by_id = {note["id"]: note["content"] for note in after.json()}
    assert contents_by_id[n1_id] == "Grocery list - add milk"
    assert contents_by_id[n2_id] == "Meeting notes"
    assert contents_by_id[n3_id] == "Ideas for project"


def test_tc049_listing_notes_for_a_user_with_none_returns_an_empty_result(
    auth_client: TestClient,
) -> None:
    listed = auth_client.get("/notes")

    assert listed.status_code == 200, listed.text
    assert listed.json() == []
