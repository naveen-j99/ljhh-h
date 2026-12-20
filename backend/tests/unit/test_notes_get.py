"""Note reading (US-009) service logic.

Calls `fetch_note` directly against the test database session (tests/conftest.py)
rather than through HTTP: this is the note-reading *service*, not the transport
around it.
"""

from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user, find_user
from app.routers.notes import edit_note, fetch_note, list_user_notes, save_note


def _user(db_session: Session):
    email = f"unit-notes-get-{uuid4().hex[:12]}@example.com"
    ensure_user(db_session, email=email, password="irrelevant-for-this-test", role=USER_ROLE)
    return find_user(db_session, email)


def test_ac020_reads_a_note_the_user_owns(db_session: Session) -> None:
    user = _user(db_session)
    saved = save_note(db_session, user=user, content="Remember the milk")

    response = fetch_note(db_session, user=user, note_id=saved.id)

    assert response.id == saved.id
    assert response.content == "Remember the milk"
    assert response.created_at == saved.created_at


def test_ac020_returns_full_content_unmodified(db_session: Session) -> None:
    user = _user(db_session)
    markup = "**bold** and - a bullet\n* another bullet\nline two"
    saved = save_note(db_session, user=user, content=markup)

    response = fetch_note(db_session, user=user, note_id=saved.id)

    assert response.content == markup


def test_ac020_rejects_reading_a_note_owned_by_someone_else(db_session: Session) -> None:
    owner = _user(db_session)
    someone_else = _user(db_session)
    saved = save_note(db_session, user=owner, content="Not yours")

    with pytest.raises(HTTPException) as excinfo:
        fetch_note(db_session, user=someone_else, note_id=saved.id)

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"


def test_ac010_rejects_reading_a_note_owned_by_someone_else(db_session: Session) -> None:
    alice = _user(db_session)
    bob = _user(db_session)
    saved = save_note(db_session, user=alice, content="Grocery list")

    with pytest.raises(HTTPException) as excinfo:
        fetch_note(db_session, user=bob, note_id=saved.id)

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"


def test_ac020_rejects_reading_an_unknown_note(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        fetch_note(db_session, user=user, note_id=str(uuid4()))

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"


def test_ac018_lists_notes_most_recently_updated_first(db_session: Session) -> None:
    user = _user(db_session)
    n1 = save_note(db_session, user=user, content="Grocery list")
    n2 = save_note(db_session, user=user, content="Meeting notes")
    n3 = save_note(db_session, user=user, content="Ideas for project")

    # n2 is edited last, so it should move to the top; n3 untouched since n1.
    edit_note(db_session, user=user, note_id=n1.id, content="Grocery list - add milk")
    edit_note(db_session, user=user, note_id=n2.id, content="Meeting notes - updated")

    notes = list_user_notes(db_session, user=user)

    assert [n.id for n in notes] == [n2.id, n1.id, n3.id]


def test_ac018_each_entry_shows_identifying_content(db_session: Session) -> None:
    user = _user(db_session)
    save_note(db_session, user=user, content="Remember the milk")

    notes = list_user_notes(db_session, user=user)

    assert len(notes) == 1
    assert notes[0].content == "Remember the milk"
    assert notes[0].updated_at is not None


def test_ac018_updating_a_note_moves_it_to_the_top(db_session: Session) -> None:
    user = _user(db_session)
    n1 = save_note(db_session, user=user, content="Grocery list")
    save_note(db_session, user=user, content="Meeting notes")

    edit_note(db_session, user=user, note_id=n1.id, content="Grocery list - add milk")

    notes = list_user_notes(db_session, user=user)

    assert notes[0].id == n1.id
    assert notes[0].content == "Grocery list - add milk"


def test_ac019_returns_an_empty_list_for_a_user_with_no_notes(db_session: Session) -> None:
    user = _user(db_session)

    notes = list_user_notes(db_session, user=user)

    assert notes == []
