"""Note folder assignment and filtering (US-010) service logic.

Calls `edit_note` and `list_user_notes` directly against the test database session
(tests/conftest.py) rather than through HTTP.
"""

from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user, find_user
from app.routers.folders import make_folder
from app.routers.notes import edit_note, list_user_notes, save_note


def _user(db_session: Session):
    email = f"unit-notes-folders-{uuid4().hex[:12]}@example.com"
    ensure_user(db_session, email=email, password="irrelevant-for-this-test", role=USER_ROLE)
    return find_user(db_session, email)


def test_ac021_assigning_a_note_to_a_folder_shows_that_folder(db_session: Session) -> None:
    user = _user(db_session)
    folder = make_folder(db_session, user=user, name="Work")
    note = save_note(db_session, user=user, content="Meeting notes for project kickoff")

    response = edit_note(db_session, user=user, note_id=note.id, content=None, folder_id=folder.id)

    assert response.folder_id == folder.id


def test_ac021_rejects_assigning_a_note_to_a_folder_that_does_not_exist(
    db_session: Session,
) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Draft for blog post")

    with pytest.raises(HTTPException) as excinfo:
        edit_note(db_session, user=user, note_id=note.id, content=None, folder_id="does-not-exist")

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "FOLDER_NOT_FOUND"

    reread = edit_note(db_session, user=user, note_id=note.id, content=None)
    assert reread.folder_id is None


def test_ac021_rejects_assigning_another_users_note_to_own_folder(db_session: Session) -> None:
    noah = _user(db_session)
    ava = _user(db_session)
    folder = make_folder(db_session, user=noah, name="Work")
    avas_note = save_note(db_session, user=ava, content="Ava's private note")

    with pytest.raises(HTTPException) as excinfo:
        edit_note(db_session, user=noah, note_id=avas_note.id, content=None, folder_id=folder.id)

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"


def test_ac022_filtering_notes_by_folder_returns_only_that_folders_notes(
    db_session: Session,
) -> None:
    user = _user(db_session)
    work = make_folder(db_session, user=user, name="Work")
    home = make_folder(db_session, user=user, name="Home")
    note1 = save_note(db_session, user=user, content="Meeting notes for project kickoff")
    note3 = save_note(db_session, user=user, content="Recipe for pasta")
    edit_note(db_session, user=user, note_id=note1.id, content=None, folder_id=work.id)
    edit_note(db_session, user=user, note_id=note3.id, content=None, folder_id=home.id)

    work_notes = list_user_notes(db_session, user=user, folder=work.id)
    home_notes = list_user_notes(db_session, user=user, folder=home.id)

    assert {n.id for n in work_notes} == {note1.id}
    assert {n.id for n in home_notes} == {note3.id}


def test_ac022_an_empty_folder_returns_an_empty_list(db_session: Session) -> None:
    user = _user(db_session)
    folder = make_folder(db_session, user=user, name="Archive")

    notes = list_user_notes(db_session, user=user, folder=folder.id)

    assert notes == []


def test_ac022_rejects_filtering_by_another_users_folder(db_session: Session) -> None:
    noah = _user(db_session)
    ava = _user(db_session)
    avas_folder = make_folder(db_session, user=ava, name="Ava's folder")
    avas_note = save_note(db_session, user=ava, content="Ava's grocery list")
    edit_note(db_session, user=ava, note_id=avas_note.id, content=None, folder_id=avas_folder.id)

    with pytest.raises(HTTPException) as excinfo:
        list_user_notes(db_session, user=noah, folder=avas_folder.id)

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "FOLDER_NOT_FOUND"


def test_ac023_moving_a_note_to_a_different_folder_updates_membership(
    db_session: Session,
) -> None:
    user = _user(db_session)
    work = make_folder(db_session, user=user, name="Work")
    home = make_folder(db_session, user=user, name="Home")
    note = save_note(db_session, user=user, content="Meeting notes for project kickoff")
    edit_note(db_session, user=user, note_id=note.id, content=None, folder_id=work.id)

    edit_note(db_session, user=user, note_id=note.id, content=None, folder_id=home.id)

    assert {n.id for n in list_user_notes(db_session, user=user, folder=work.id)} == set()
    assert {n.id for n in list_user_notes(db_session, user=user, folder=home.id)} == {note.id}


def test_ac023_removing_a_note_from_its_folder_unfiles_it(db_session: Session) -> None:
    user = _user(db_session)
    home = make_folder(db_session, user=user, name="Home")
    note = save_note(db_session, user=user, content="Meeting notes for project kickoff")
    edit_note(db_session, user=user, note_id=note.id, content=None, folder_id=home.id)

    response = edit_note(db_session, user=user, note_id=note.id, content=None, folder_id=None)

    assert response.folder_id is None
    assert {n.id for n in list_user_notes(db_session, user=user, folder=home.id)} == set()


def test_ac023_omitting_folder_id_leaves_folder_membership_unchanged(
    db_session: Session,
) -> None:
    user = _user(db_session)
    work = make_folder(db_session, user=user, name="Work")
    note = save_note(db_session, user=user, content="Meeting notes for project kickoff")
    edit_note(db_session, user=user, note_id=note.id, content=None, folder_id=work.id)

    response = edit_note(db_session, user=user, note_id=note.id, content="Updated content")

    assert response.folder_id == work.id
