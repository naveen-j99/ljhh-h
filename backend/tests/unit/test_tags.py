"""Tag management (US-011) service logic.

Calls `attach_tag`, `detach_tag` and `list_user_tags` (app/routers/tags.py) and
`save_note` / `list_user_notes` (app/routers/notes.py) directly against the test
database session (tests/conftest.py) rather than through HTTP.
"""

from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user, find_user
from app.routers.notes import list_user_notes, save_note
from app.routers.tags import attach_tag, detach_tag, list_user_tags


def _user(db_session: Session):
    email = f"unit-tags-{uuid4().hex[:12]}@example.com"
    ensure_user(db_session, email=email, password="irrelevant-for-this-test", role=USER_ROLE)
    return find_user(db_session, email)


def test_ac024_adding_a_tag_shows_it_on_the_note(db_session: Session) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Shopping list")

    response = attach_tag(db_session, user=user, note_id=note.id, name="groceries")

    assert [t.name for t in response.tags] == ["groceries"]


def test_ac024_adding_several_tags_shows_them_all(db_session: Session) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Trip notes")

    attach_tag(db_session, user=user, note_id=note.id, name="travel")
    response = attach_tag(db_session, user=user, note_id=note.id, name="2027")

    assert {t.name for t in response.tags} == {"travel", "2027"}


def test_ac024_adding_the_same_tag_twice_does_not_duplicate_it(db_session: Session) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Shopping list")

    attach_tag(db_session, user=user, note_id=note.id, name="groceries")
    response = attach_tag(db_session, user=user, note_id=note.id, name="groceries")

    assert [t.name for t in response.tags] == ["groceries"]


def test_ac024_reusing_a_tag_name_reuses_the_same_tag(db_session: Session) -> None:
    user = _user(db_session)
    note1 = save_note(db_session, user=user, content="Shopping list")
    note2 = save_note(db_session, user=user, content="Another list")

    r1 = attach_tag(db_session, user=user, note_id=note1.id, name="groceries")
    r2 = attach_tag(db_session, user=user, note_id=note2.id, name="groceries")

    assert r1.tags[0].id == r2.tags[0].id


def test_ac024_rejects_adding_a_tag_to_a_note_owned_by_someone_else(db_session: Session) -> None:
    owner = _user(db_session)
    other = _user(db_session)
    note = save_note(db_session, user=owner, content="Private note")

    with pytest.raises(HTTPException) as excinfo:
        attach_tag(db_session, user=other, note_id=note.id, name="hack")

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"


def test_ac024_rejects_adding_a_tag_to_an_unknown_note(db_session: Session) -> None:
    user = _user(db_session)

    with pytest.raises(HTTPException) as excinfo:
        attach_tag(db_session, user=user, note_id="does-not-exist", name="groceries")

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"


def test_ac025_filtering_notes_by_tag_returns_only_matching_notes(db_session: Session) -> None:
    user = _user(db_session)
    tagged = save_note(db_session, user=user, content="Shopping list")
    untagged = save_note(db_session, user=user, content="Work log")
    attach_tag(db_session, user=user, note_id=tagged.id, name="groceries")

    notes = list_user_notes(db_session, user=user, tag="groceries")

    ids = {n.id for n in notes}
    assert tagged.id in ids
    assert untagged.id not in ids


def test_ac025_filtering_by_an_unused_tag_returns_an_empty_list(db_session: Session) -> None:
    user = _user(db_session)
    save_note(db_session, user=user, content="Shopping list")

    notes = list_user_notes(db_session, user=user, tag="archive")

    assert notes == []


def test_ac025_filtering_excludes_another_users_note_with_the_same_tag_name(
    db_session: Session,
) -> None:
    mia = _user(db_session)
    noah = _user(db_session)
    mias_note = save_note(db_session, user=mia, content="Mia's shopping")
    noahs_note = save_note(db_session, user=noah, content="Noah's shopping")
    attach_tag(db_session, user=mia, note_id=mias_note.id, name="groceries")
    attach_tag(db_session, user=noah, note_id=noahs_note.id, name="groceries")

    mias_results = list_user_notes(db_session, user=mia, tag="groceries")
    noahs_results = list_user_notes(db_session, user=noah, tag="groceries")

    assert {n.id for n in mias_results} == {mias_note.id}
    assert {n.id for n in noahs_results} == {noahs_note.id}


def test_ac025_lists_only_the_signed_in_users_distinct_tags(db_session: Session) -> None:
    mia = _user(db_session)
    noah = _user(db_session)
    mias_note = save_note(db_session, user=mia, content="Mia's note")
    noahs_note = save_note(db_session, user=noah, content="Noah's note")
    attach_tag(db_session, user=mia, note_id=mias_note.id, name="groceries")
    attach_tag(db_session, user=noah, note_id=noahs_note.id, name="groceries")

    mias_tags = list_user_tags(db_session, user=mia)

    assert [t.name for t in mias_tags] == ["groceries"]


def test_ac026_removing_a_tag_drops_it_from_the_note(db_session: Session) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Shopping list")
    added = attach_tag(db_session, user=user, note_id=note.id, name="groceries")
    tag_id = added.tags[0].id

    response = detach_tag(db_session, user=user, note_id=note.id, tag_id=tag_id)

    assert response.tags == []


def test_ac026_removing_a_tag_excludes_the_note_from_that_tags_filter(
    db_session: Session,
) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Shopping list")
    added = attach_tag(db_session, user=user, note_id=note.id, name="groceries")
    tag_id = added.tags[0].id

    detach_tag(db_session, user=user, note_id=note.id, tag_id=tag_id)

    assert list_user_notes(db_session, user=user, tag="groceries") == []


def test_ac026_rejects_removing_a_tag_not_on_the_note(db_session: Session) -> None:
    user = _user(db_session)
    note = save_note(db_session, user=user, content="Shopping list")

    with pytest.raises(HTTPException) as excinfo:
        detach_tag(db_session, user=user, note_id=note.id, tag_id="does-not-exist")

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "TAG_NOT_FOUND"


def test_ac026_rejects_removing_a_tag_from_a_note_owned_by_someone_else(
    db_session: Session,
) -> None:
    owner = _user(db_session)
    other = _user(db_session)
    note = save_note(db_session, user=owner, content="Trip notes")
    added = attach_tag(db_session, user=owner, note_id=note.id, name="travel")
    tag_id = added.tags[0].id

    with pytest.raises(HTTPException) as excinfo:
        detach_tag(db_session, user=other, note_id=note.id, tag_id=tag_id)

    assert excinfo.value.status_code == 404
    assert excinfo.value.detail["code"] == "NOTE_NOT_FOUND"

    reread = list_user_notes(db_session, user=owner, tag="travel")
    assert {n.id for n in reread} == {note.id}
