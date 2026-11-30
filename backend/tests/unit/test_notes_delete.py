"""Note deletion (US-007) service logic.

Calls `remove_note` directly against the test database session (tests/conftest.py)
rather than through HTTP: this is the note-deleting *service*, not the transport
around it.
"""

from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user, find_user
from app.models import Note
from app.routers.notes import remove_note, save_note


def _user(db_session: Session):
    email = f"unit-notes-delete-{uuid4().hex[:12]}@example.com"
    ensure_user(db_session, email=email, password="irrelevant-for-this-test", role=USER_ROLE)
    return find_user(db_session, email)


def test_ac016_deletes_a_note_the_user_owns(db_session: Session) -> None:
    user = _user(db_session)
    saved = save_note(db_session, user=user, content="Remember the milk")

    remove_note(db_session, user=user, note_id=saved.id)

    stored = db_session.scalars(select(Note).where(Note.id == saved.id)).first()
    assert stored is None


def test_ac016_deleted_note_no_longer_appears_in_the_users_notes(db_session: Session) -> None:
    user = _user(db_session)
    kept = save_note(db_session, user=user, content="Keep this one")
    removed = save_note(db_session, user=user, content="Remove this one")

    remove_note(db_session, user=user, note_id=removed.id)

    notes = db_session.scalars(select(Note).where(Note.user_id == str(user.id))).all()
    ids = {note.id for note in notes}
    assert ids == {kept.id}


def test_ac016_rejects_deleting_a_note_owned_by_someone_else(db_session: Session) -> None:
    owner = _user(db_session)
    someone_else = _user(db_session)
    saved = save_note(db_session, user=owner, content="Not yours")

    with pytest.raises(HTTPException) as excinfo:
        remove_note(db_session, user=someone_else, note_id=saved.id)

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"

    stored = db_session.scalars(select(Note).where(Note.id == saved.id)).first()
    assert stored is not None


def test_ac016_rejects_deleting_an_unknown_note(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        remove_note(db_session, user=user, note_id=str(uuid4()))

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"


def test_ac017_nothing_is_removed_when_the_delete_is_never_called(db_session: Session) -> None:
    """AC-017: cancelling a delete keeps the note -- nothing happens unless the
    endpoint is called, so a note that is only saved, never deleted, stays."""
    user = _user(db_session)
    saved = save_note(db_session, user=user, content="Never deleted")

    stored = db_session.scalars(select(Note).where(Note.id == saved.id)).first()
    assert stored is not None
    assert stored.content == "Never deleted"
