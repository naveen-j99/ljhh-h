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
from app.routers.notes import edit_note, list_user_notes, save_note, search_user_notes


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


def test_ac009_lists_only_the_signed_in_users_notes(db_session: Session) -> None:
    alice = _user(db_session)
    bob = _user(db_session)
    save_note(db_session, user=alice, content="Grocery list")
    save_note(db_session, user=alice, content="Trip to Paris")
    save_note(db_session, user=bob, content="Budget 2026")

    alice_notes = list_user_notes(db_session, user=alice)

    contents = {note.content for note in alice_notes}
    assert contents == {"Grocery list", "Trip to Paris"}


def test_ac009_search_returns_only_the_signed_in_users_matches(db_session: Session) -> None:
    alice = _user(db_session)
    bob = _user(db_session)
    save_note(db_session, user=alice, content="Trip to Paris")
    save_note(db_session, user=bob, content="Paris trip planning")

    results = search_user_notes(db_session, user=alice, query="Paris")

    contents = {note.content for note in results}
    assert contents == {"Trip to Paris"}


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


def test_ac014_updates_the_stored_content(db_session: Session) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Buy milk")

    response = edit_note(db_session, user=user, note_id=note.id, content="Buy almond milk and eggs")

    assert response.content == "Buy almond milk and eggs"

    stored = db_session.scalars(select(Note).where(Note.id == note.id)).first()
    assert stored is not None
    assert stored.content == "Buy almond milk and eggs"


def test_ac014_the_updated_content_is_returned_on_a_later_read(db_session: Session) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Buy milk")

    edit_note(db_session, user=user, note_id=note.id, content="Buy almond milk and eggs")

    reread = db_session.scalars(select(Note).where(Note.id == note.id)).first()
    assert reread is not None
    assert reread.content == "Buy almond milk and eggs"


def test_ac014_rejects_editing_a_note_owned_by_someone_else(db_session: Session) -> None:
    owner = _user(db_session)
    other = _user(db_session)
    note = save_note(db_session, user=owner, content="Private thoughts")

    with pytest.raises(HTTPException) as excinfo:
        edit_note(db_session, user=other, note_id=note.id, content="Hacked content")

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"

    stored = db_session.scalars(select(Note).where(Note.id == note.id)).first()
    assert stored is not None
    assert stored.content == "Private thoughts"


def test_ac014_rejects_an_unknown_note(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        edit_note(db_session, user=user, note_id="does-not-exist", content="New content")

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"


def test_ac014_rejects_empty_content(db_session: Session) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Draft text")

    with pytest.raises(HTTPException) as excinfo:
        edit_note(db_session, user=user, note_id=note.id, content="   ")

    assert excinfo.value.status_code == 422
    assert excinfo.value.detail["code"] == "NOTE_CONTENT_REQUIRED"

    stored = db_session.scalars(select(Note).where(Note.id == note.id)).first()
    assert stored is not None
    assert stored.content == "Draft text"


def test_ac024_a_freshly_saved_note_carries_no_tags(db_session: Session) -> None:
    user = _user(db_session)

    response = save_note(db_session, user=user, content="Shopping list")

    assert response.tags == []


def test_ac015_content_is_unchanged_when_no_update_is_made(db_session: Session) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Draft text")

    first_read = db_session.scalars(select(Note).where(Note.id == note.id)).first()
    second_read = db_session.scalars(select(Note).where(Note.id == note.id)).first()

    assert first_read is not None
    assert second_read is not None
    assert first_read.content == "Draft text"
    assert second_read.content == "Draft text"
