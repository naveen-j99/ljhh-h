"""Note creation (US-005) service logic.

Calls `save_note` directly against the test database session (tests/conftest.py)
rather than through HTTP: this is the note-saving *service*, not the transport
around it.
"""

from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user, find_user
from app.models import Note
from app.routers.notes import save_note


def _user(db_session: Session):
    email = f"unit-notes-{uuid4().hex[:12]}@example.com"
    ensure_user(db_session, email=email, password="irrelevant-for-this-test", role=USER_ROLE)
    return find_user(db_session, email)


def test_ac011_saves_a_note_to_the_signed_in_users_account(db_session: Session) -> None:
    user = _user(db_session)

    response = save_note(db_session, user=user, content="Remember the milk")

    assert response.content == "Remember the milk"
    assert response.id

    stored = db_session.scalars(select(Note).where(Note.id == response.id)).first()
    assert stored is not None
    assert stored.user_id == str(user.id)
    assert stored.content == "Remember the milk"


def test_ac011_a_saved_note_appears_in_the_users_notes(db_session: Session) -> None:
    user = _user(db_session)

    save_note(db_session, user=user, content="First note")
    save_note(db_session, user=user, content="Second note")

    notes = db_session.scalars(select(Note).where(Note.user_id == str(user.id))).all()
    contents = {note.content for note in notes}
    assert contents == {"First note", "Second note"}


def test_ac012_rejects_empty_content(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        save_note(db_session, user=user, content="")

    assert excinfo.value.status_code == 422
    assert excinfo.value.detail["code"] == "NOTE_CONTENT_REQUIRED"


def test_ac012_rejects_whitespace_only_content(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        save_note(db_session, user=user, content="   \n\t  ")

    assert excinfo.value.status_code == 422
    assert excinfo.value.detail["code"] == "NOTE_CONTENT_REQUIRED"


def test_ac012_nothing_invalid_is_stored_when_content_is_rejected(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException):
        save_note(db_session, user=user, content="")

    notes = db_session.scalars(select(Note).where(Note.user_id == str(user.id))).all()
    assert notes == []


def test_ac013_formatting_markup_is_stored_and_returned_as_plain_text(
    db_session: Session,
) -> None:
    user = _user(db_session)
    markup = "**bold** and - a bullet\n* another bullet"

    response = save_note(db_session, user=user, content=markup)

    assert response.content == markup

    stored = db_session.scalars(select(Note).where(Note.id == response.id)).first()
    assert stored is not None
    assert stored.content == markup
