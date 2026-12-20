"""Folder management (US-010) service logic.

Calls the service functions directly against the test database session
(tests/conftest.py) rather than through HTTP.
"""

from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user, find_user
from app.models import Folder, Note
from app.routers.folders import list_user_folders, make_folder, remove_folder
from app.routers.notes import save_note


def _user(db_session: Session):
    email = f"unit-folders-{uuid4().hex[:12]}@example.com"
    ensure_user(db_session, email=email, password="irrelevant-for-this-test", role=USER_ROLE)
    return find_user(db_session, email)


def test_ac021_creates_a_folder_for_the_signed_in_user(db_session: Session) -> None:
    user = _user(db_session)

    response = make_folder(db_session, user=user, name="Work")

    assert response.name == "Work"
    assert response.id

    stored = db_session.scalars(select(Folder).where(Folder.id == response.id)).first()
    assert stored is not None
    assert stored.user_id == str(user.id)
    assert stored.name == "Work"


def test_ac021_rejects_an_empty_name(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        make_folder(db_session, user=user, name="")

    assert excinfo.value.status_code == 400
    assert excinfo.value.detail["code"] == "FOLDER_NAME_REQUIRED"


def test_ac021_rejects_a_whitespace_only_name(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        make_folder(db_session, user=user, name="   ")

    assert excinfo.value.status_code == 400
    assert excinfo.value.detail["code"] == "FOLDER_NAME_REQUIRED"


def test_ac021_nothing_invalid_is_stored_when_name_is_rejected(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException):
        make_folder(db_session, user=user, name="")

    folders = db_session.scalars(select(Folder).where(Folder.user_id == str(user.id))).all()
    assert folders == []


def test_ac022_lists_only_the_signed_in_users_folders(db_session: Session) -> None:
    alice = _user(db_session)
    bob = _user(db_session)
    make_folder(db_session, user=alice, name="Work")
    make_folder(db_session, user=alice, name="Home")
    make_folder(db_session, user=bob, name="Bob's folder")

    folders = list_user_folders(db_session, user=alice)

    names = {f.name for f in folders}
    assert names == {"Work", "Home"}


def test_ac022_a_user_with_no_folders_gets_an_empty_list(db_session: Session) -> None:
    user = _user(db_session)

    folders = list_user_folders(db_session, user=user)

    assert folders == []


def test_ac023_deleting_a_folder_unfiles_its_notes(db_session: Session) -> None:
    user = _user(db_session)
    folder = make_folder(db_session, user=user, name="Temp")
    note = save_note(db_session, user=user, content="Temporary idea")
    stored_note = db_session.scalars(select(Note).where(Note.id == note.id)).first()
    assert stored_note is not None
    stored_note.folder_id = folder.id
    db_session.commit()

    remove_folder(db_session, user=user, folder_id=folder.id)

    stored_folder = db_session.scalars(select(Folder).where(Folder.id == folder.id)).first()
    assert stored_folder is None
    reread_note = db_session.scalars(select(Note).where(Note.id == note.id)).first()
    assert reread_note is not None
    assert reread_note.folder_id is None


def test_ac023_rejects_deleting_a_folder_owned_by_someone_else(db_session: Session) -> None:
    owner = _user(db_session)
    other = _user(db_session)
    folder = make_folder(db_session, user=owner, name="Private")

    with pytest.raises(HTTPException) as excinfo:
        remove_folder(db_session, user=other, folder_id=folder.id)

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "FOLDER_NOT_FOUND"

    stored = db_session.scalars(select(Folder).where(Folder.id == folder.id)).first()
    assert stored is not None


def test_ac023_rejects_deleting_an_unknown_folder(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        remove_folder(db_session, user=user, folder_id="does-not-exist")

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "FOLDER_NOT_FOUND"
