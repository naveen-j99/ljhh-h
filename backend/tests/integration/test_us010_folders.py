"""US-010 folder organisation tests: GET/POST /folders, DELETE /folders/{id} and
PUT /notes/{id} (AC-021, AC-022, AC-023).

TC-067: creating a folder and assigning a note to it shows the note under that folder.
TC-069: assigning a note to a non-existent folder is refused.
TC-070: a user cannot assign another user's note to their own folder.
TC-071: creating a folder with a missing or empty name is refused.
TC-072: filtering notes by folder returns only that folder's notes.
TC-074: an empty folder returns an empty note list.
TC-075: filtering notes by another user's folder id does not leak their notes.
TC-076: moving a note to a different folder updates which folder lists it.
TC-077: removing a note from its folder unfiles it.
TC-080: deleting a folder unfiles the notes it contained.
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


def test_tc067_create_a_folder_and_assign_a_note_to_it(auth_client: TestClient) -> None:
    folder = auth_client.post("/folders", json={"name": "Work"})
    assert folder.status_code == 201, folder.text
    folder_id = folder.json()["id"]

    note = auth_client.post("/notes", json={"content": "Meeting notes for project kickoff"})
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]

    updated = auth_client.put(f"/notes/{note_id}", json={"folderId": folder_id})
    assert updated.status_code == 200, updated.text
    assert updated.json()["folderId"] == folder_id

    listed = auth_client.get("/notes", params={"folder": folder_id})
    assert listed.status_code == 200, listed.text
    ids = [n["id"] for n in listed.json()]
    assert note_id in ids


def test_tc069_assign_a_note_to_a_folder_that_does_not_exist(auth_client: TestClient) -> None:
    note = auth_client.post("/notes", json={"content": "Draft for blog post"})
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]

    attempt = auth_client.put(f"/notes/{note_id}", json={"folderId": "folder-missing-99"})
    assert attempt.status_code in (400, 404), attempt.text

    fetched = auth_client.get(f"/notes/{note_id}")
    assert fetched.status_code == 200, fetched.text
    assert fetched.json()["folderId"] is None


def test_tc070_cannot_assign_another_users_note_to_own_folder(client: TestClient) -> None:
    noah_email = f"noah-{secrets.token_hex(6)}@example.com"
    noah_pw = secrets.token_urlsafe(16)
    noah_headers = _register_and_login(client, noah_email, noah_pw)

    ava_email = f"ava-{secrets.token_hex(6)}@example.com"
    ava_pw = secrets.token_urlsafe(16)
    ava_headers = _register_and_login(client, ava_email, ava_pw)

    folder = client.post("/folders", json={"name": "Work"}, headers=noah_headers)
    assert folder.status_code == 201, folder.text
    folder_id = folder.json()["id"]

    ava_note = client.post("/notes", json={"content": "Ava's private note"}, headers=ava_headers)
    assert ava_note.status_code == 201, ava_note.text
    ava_note_id = ava_note.json()["id"]

    attempt = client.put(
        f"/notes/{ava_note_id}", json={"folderId": folder_id}, headers=noah_headers
    )
    assert attempt.status_code in (403, 404), attempt.text

    ava_fetch = client.get(f"/notes/{ava_note_id}", headers=ava_headers)
    assert ava_fetch.status_code == 200, ava_fetch.text
    assert ava_fetch.json()["folderId"] is None


def test_tc071_create_a_folder_with_a_missing_or_empty_name(auth_client: TestClient) -> None:
    before = auth_client.get("/folders")
    assert before.status_code == 200, before.text
    before_count = len(before.json())

    empty_name = auth_client.post("/folders", json={"name": ""})
    assert empty_name.status_code == 400, empty_name.text

    no_name = auth_client.post("/folders", json={})
    assert no_name.status_code == 400, no_name.text

    after = auth_client.get("/folders")
    assert after.status_code == 200, after.text
    assert len(after.json()) == before_count
    names = [f["name"] for f in after.json()]
    assert "" not in names


def test_tc072_filtering_notes_by_folder_returns_only_that_folders_notes(
    auth_client: TestClient,
) -> None:
    work = auth_client.post("/folders", json={"name": "Work"})
    assert work.status_code == 201, work.text
    work_id = work.json()["id"]

    home = auth_client.post("/folders", json={"name": "Home"})
    assert home.status_code == 201, home.text
    home_id = home.json()["id"]

    note_1 = auth_client.post("/notes", json={"content": "Meeting notes for project kickoff"})
    assert note_1.status_code == 201, note_1.text
    note_1_id = note_1.json()["id"]
    put_1 = auth_client.put(f"/notes/{note_1_id}", json={"folderId": work_id})
    assert put_1.status_code == 200, put_1.text

    note_3 = auth_client.post("/notes", json={"content": "Recipe for pasta"})
    assert note_3.status_code == 201, note_3.text
    note_3_id = note_3.json()["id"]
    put_3 = auth_client.put(f"/notes/{note_3_id}", json={"folderId": home_id})
    assert put_3.status_code == 200, put_3.text

    work_list = auth_client.get("/notes", params={"folder": work_id})
    assert work_list.status_code == 200, work_list.text
    work_ids = [n["id"] for n in work_list.json()]
    assert work_ids == [note_1_id]

    home_list = auth_client.get("/notes", params={"folder": home_id})
    assert home_list.status_code == 200, home_list.text
    home_ids = [n["id"] for n in home_list.json()]
    assert home_ids == [note_3_id]


def test_tc074_empty_folder_returns_an_empty_note_list(auth_client: TestClient) -> None:
    folder = auth_client.post("/folders", json={"name": "Archive"})
    assert folder.status_code == 201, folder.text
    folder_id = folder.json()["id"]

    listed = auth_client.get("/notes", params={"folder": folder_id})
    assert listed.status_code == 200, listed.text
    assert listed.json() == []


def test_tc075_cannot_list_notes_by_another_users_folder_id(client: TestClient) -> None:
    noah_email = f"noah-{secrets.token_hex(6)}@example.com"
    noah_pw = secrets.token_urlsafe(16)
    noah_headers = _register_and_login(client, noah_email, noah_pw)

    ava_email = f"ava-{secrets.token_hex(6)}@example.com"
    ava_pw = secrets.token_urlsafe(16)
    ava_headers = _register_and_login(client, ava_email, ava_pw)

    ava_folder = client.post("/folders", json={"name": "Ava's folder"}, headers=ava_headers)
    assert ava_folder.status_code == 201, ava_folder.text
    ava_folder_id = ava_folder.json()["id"]

    ava_note = client.post("/notes", json={"content": "Ava's grocery list"}, headers=ava_headers)
    assert ava_note.status_code == 201, ava_note.text
    ava_note_id = ava_note.json()["id"]
    put_ava = client.put(
        f"/notes/{ava_note_id}", json={"folderId": ava_folder_id}, headers=ava_headers
    )
    assert put_ava.status_code == 200, put_ava.text

    attempt = client.get("/notes", params={"folder": ava_folder_id}, headers=noah_headers)
    assert attempt.status_code in (200, 403, 404), attempt.text
    if attempt.status_code == 200:
        ids = [n["id"] for n in attempt.json()]
        assert ava_note_id not in ids

    ava_fetch = client.get(f"/notes/{ava_note_id}", headers=ava_headers)
    assert ava_fetch.status_code == 200, ava_fetch.text
    assert ava_fetch.json()["folderId"] == ava_folder_id


def test_tc076_moving_a_note_to_a_different_folder_updates_membership(
    auth_client: TestClient,
) -> None:
    work = auth_client.post("/folders", json={"name": "Work"})
    assert work.status_code == 201, work.text
    work_id = work.json()["id"]

    home = auth_client.post("/folders", json={"name": "Home"})
    assert home.status_code == 201, home.text
    home_id = home.json()["id"]

    note = auth_client.post("/notes", json={"content": "Meeting notes for project kickoff"})
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]

    put_work = auth_client.put(f"/notes/{note_id}", json={"folderId": work_id})
    assert put_work.status_code == 200, put_work.text

    moved = auth_client.put(f"/notes/{note_id}", json={"folderId": home_id})
    assert moved.status_code == 200, moved.text
    assert moved.json()["folderId"] == home_id

    work_list = auth_client.get("/notes", params={"folder": work_id})
    assert work_list.status_code == 200, work_list.text
    assert note_id not in [n["id"] for n in work_list.json()]

    home_list = auth_client.get("/notes", params={"folder": home_id})
    assert home_list.status_code == 200, home_list.text
    assert note_id in [n["id"] for n in home_list.json()]


def test_tc077_removing_a_note_from_its_folder_unfiles_it(auth_client: TestClient) -> None:
    home = auth_client.post("/folders", json={"name": "Home"})
    assert home.status_code == 201, home.text
    home_id = home.json()["id"]

    note = auth_client.post("/notes", json={"content": "Recipe for pasta"})
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]

    put_home = auth_client.put(f"/notes/{note_id}", json={"folderId": home_id})
    assert put_home.status_code == 200, put_home.text

    unfiled = auth_client.put(f"/notes/{note_id}", json={"folderId": None})
    assert unfiled.status_code == 200, unfiled.text
    assert unfiled.json()["folderId"] is None

    home_list = auth_client.get("/notes", params={"folder": home_id})
    assert home_list.status_code == 200, home_list.text
    assert note_id not in [n["id"] for n in home_list.json()]


def test_tc080_deleting_a_folder_unfiles_its_notes(auth_client: TestClient) -> None:
    temp = auth_client.post("/folders", json={"name": "Temp"})
    assert temp.status_code == 201, temp.text
    temp_id = temp.json()["id"]

    note = auth_client.post("/notes", json={"content": "Temporary idea"})
    assert note.status_code == 201, note.text
    note_id = note.json()["id"]

    put_temp = auth_client.put(f"/notes/{note_id}", json={"folderId": temp_id})
    assert put_temp.status_code == 200, put_temp.text

    deleted = auth_client.delete(f"/folders/{temp_id}")
    assert deleted.status_code in (200, 204), deleted.text

    fetched = auth_client.get(f"/notes/{note_id}")
    assert fetched.status_code == 200, fetched.text
    assert fetched.json()["folderId"] is None
