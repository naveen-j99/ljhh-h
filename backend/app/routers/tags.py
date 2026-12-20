"""Tag management (US-011): GET /tags, POST /notes/{id}/tags, DELETE /notes/{id}/tags/{tag_id}.

AC-024: adding a tag to a note saves it with the note and shows it there.
AC-025: GET /notes?tag= (app/routers/notes.py) narrows the notes list to notes
carrying that tag -- this file only lists the signed-in user's distinct tags.
AC-026: removing a tag drops it from the note's response and from that tag's
filter results.
"""

from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.errors import NOTE_NOT_FOUND, SESSION_REQUIRED, TAG_NOT_FOUND
from app.models import Note, NoteTag, Tag, User
from app.routers.notes import note_response
from app.schemas import NoteResponse, TagCreateRequest, TagResponse

router = APIRouter(tags=["Tags"])


@router.get(
    "/tags",
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
    },
)
def list_tags(
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> list[TagResponse]:
    """AC-025: the signed-in user's distinct tags, so the caller can offer them as
    filters.
    """
    return list_user_tags(session, user=user)


def list_user_tags(session: Session, *, user: User) -> list[TagResponse]:
    tags = session.scalars(
        select(Tag).where(Tag.user_id == str(user.id)).order_by(Tag.name.asc())
    ).all()
    return [TagResponse(id=t.id, name=t.name) for t in tags]


def _owned_note(session: Session, *, user: User, note_id: str) -> Note:
    note = session.scalars(
        select(Note).where(Note.id == note_id, Note.user_id == str(user.id))
    ).first()
    if note is None:
        raise HTTPException(
            NOTE_NOT_FOUND.status_code,
            detail={"code": NOTE_NOT_FOUND.code, "message": NOTE_NOT_FOUND.message},
        )
    return note


@router.post(
    "/notes/{id}/tags",
    status_code=201,
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
        NOTE_NOT_FOUND.status_code: {"description": NOTE_NOT_FOUND.message},
    },
)
def add_tag(
    id: str,
    body: TagCreateRequest,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> NoteResponse:
    """AC-024: add a tag to a note the signed-in user owns, creating the tag if it is
    new; a note that does not exist, or belongs to someone else, is refused with
    NOTE_NOT_FOUND.
    """
    return attach_tag(session, user=user, note_id=id, name=body.name)


def attach_tag(session: Session, *, user: User, note_id: str, name: str) -> NoteResponse:
    """AC-024: a tag is created the first time this user names it, and reused (by
    name, scoped to the user) every time after; adding a tag the note already
    carries changes nothing.
    """
    note = _owned_note(session, user=user, note_id=note_id)
    tag = session.scalars(select(Tag).where(Tag.user_id == str(user.id), Tag.name == name)).first()
    if tag is None:
        tag = Tag(id=str(uuid4()), user_id=str(user.id), name=name)
        session.add(tag)
        session.flush()
    link = session.scalars(
        select(NoteTag).where(NoteTag.note_id == note.id, NoteTag.tag_id == tag.id)
    ).first()
    if link is None:
        session.add(NoteTag(note_id=note.id, tag_id=tag.id))
    session.commit()
    session.refresh(note)
    return note_response(session, note)


@router.delete(
    "/notes/{id}/tags/{tag_id}",
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
        NOTE_NOT_FOUND.status_code: {"description": NOTE_NOT_FOUND.message},
        TAG_NOT_FOUND.status_code: {"description": TAG_NOT_FOUND.message},
    },
)
def remove_tag(
    id: str,
    tag_id: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> NoteResponse:
    """AC-026: remove a tag from a note the signed-in user owns, so it no longer
    shows on the note or appears when filtering by it.
    """
    return detach_tag(session, user=user, note_id=id, tag_id=tag_id)


def detach_tag(session: Session, *, user: User, note_id: str, tag_id: str) -> NoteResponse:
    """AC-026: a tag the note does not currently carry (an unknown tag id, or one
    never added to it) is refused with TAG_NOT_FOUND rather than silently ignored.
    """
    note = _owned_note(session, user=user, note_id=note_id)
    link = session.scalars(
        select(NoteTag).where(NoteTag.note_id == note.id, NoteTag.tag_id == tag_id)
    ).first()
    if link is None:
        raise HTTPException(
            TAG_NOT_FOUND.status_code,
            detail={"code": TAG_NOT_FOUND.code, "message": TAG_NOT_FOUND.message},
        )
    session.delete(link)
    session.commit()
    session.refresh(note)
    return note_response(session, note)
