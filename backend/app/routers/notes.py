"""Note creation and deletion (US-005, US-007): POST /notes, DELETE /notes/{id}.

AC-011: a signed-in user saves a note and it is attached to their account.
AC-012: content that is empty, or only whitespace, is refused rather than stored.
AC-013: content is stored and returned exactly as typed, with no rich-text
interpretation -- plain text in, plain text out.
AC-016: a note the caller owns is fully removed: it no longer appears in the
list, reading view or search results.
AC-017: cancelling a delete keeps the note -- this is enforced by the frontend
never calling the endpoint until the caller confirms, so a call always deletes.
"""

from datetime import UTC, datetime
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.errors import FOLDER_NOT_FOUND, NOTE_CONTENT_REQUIRED, NOTE_NOT_FOUND, SESSION_REQUIRED
from app.models import Folder, Note, NoteTag, Tag, User
from app.schemas import NoteCreateRequest, NoteResponse, NoteUpdateRequest, TagResponse

router = APIRouter(prefix="/notes", tags=["Notes"])


def note_response(session: Session, note: Note) -> NoteResponse:
    """AC-024 / AC-026: a note's `tags` always reflects what `note_tags` currently
    says it carries, so an add or a remove shows up here the next time the note is
    read, with nothing cached in between.
    """
    tags = session.scalars(
        select(Tag)
        .join(NoteTag, NoteTag.tag_id == Tag.id)
        .where(NoteTag.note_id == note.id)
        .order_by(Tag.name.asc())
    ).all()
    return NoteResponse(
        id=note.id,
        content=note.content,
        created_at=note.created_at,
        updated_at=note.updated_at,
        folder_id=note.folder_id,
        tags=[TagResponse(id=t.id, name=t.name) for t in tags],
    )


@router.post(
    "",
    status_code=201,
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
        NOTE_CONTENT_REQUIRED.status_code: {"description": NOTE_CONTENT_REQUIRED.message},
    },
)
def create_note(
    body: NoteCreateRequest,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> NoteResponse:
    """AC-011 / AC-012 / AC-013: save a plain-text note for the signed-in user."""
    return save_note(session, user=user, content=body.content)


def save_note(session: Session, *, user: User, content: str) -> NoteResponse:
    """The logic behind POST /notes, callable directly from the unit tests.

    AC-012: content that is empty or only whitespace is refused; nothing invalid is
    stored. AC-013: the content that is stored, and returned, is exactly what was
    typed -- no trimming of interior whitespace, no markup interpretation.
    """
    if not content.strip():
        raise HTTPException(
            NOTE_CONTENT_REQUIRED.status_code,
            detail={"code": NOTE_CONTENT_REQUIRED.code, "message": NOTE_CONTENT_REQUIRED.message},
        )
    note = Note(id=str(uuid4()), user_id=str(user.id), content=content)
    session.add(note)
    session.commit()
    session.refresh(note)
    return note_response(session, note)


@router.get(
    "",
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
        FOLDER_NOT_FOUND.status_code: {"description": FOLDER_NOT_FOUND.message},
    },
)
def list_notes(
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
    folder: str | None = None,
    tag: str | None = None,
) -> list[NoteResponse]:
    """AC-018 / AC-019: the signed-in user's notes, most recently updated first, or an
    empty list when the user has none yet. `folder` and `tag` narrow the list to notes
    in that folder, or carrying that tag.

    A note removed by DELETE /notes/{id} is gone from `notes`, so it is gone from
    this list too: both read from the same table, with no separate cache to clear.
    """
    return list_user_notes(session, user=user, folder=folder, tag=tag)


def list_user_notes(
    session: Session, *, user: User, folder: str | None = None, tag: str | None = None
) -> list[NoteResponse]:
    """AC-018: the signed-in user's notes, most recently updated first. AC-019: a user
    with none yet gets an empty list, not an error.

    AC-022: `folder` narrows the list to notes assigned to that folder; it must name
    a folder the signed-in user owns, refused with FOLDER_NOT_FOUND otherwise (never
    revealing whether some other account owns a folder with that id).

    AC-025: `tag` narrows the list to notes carrying a tag of that name, scoped to
    the signed-in user's own tags -- another user's note carrying a tag with the
    same name is never included.
    """
    query = select(Note).where(Note.user_id == str(user.id))
    if folder is not None:
        owned = session.scalars(
            select(Folder).where(Folder.id == folder, Folder.user_id == str(user.id))
        ).first()
        if owned is None:
            raise HTTPException(
                FOLDER_NOT_FOUND.status_code,
                detail={"code": FOLDER_NOT_FOUND.code, "message": FOLDER_NOT_FOUND.message},
            )
        query = query.where(Note.folder_id == folder)
    if tag is not None:
        query = (
            query.join(NoteTag, NoteTag.note_id == Note.id)
            .join(Tag, Tag.id == NoteTag.tag_id)
            .where(Tag.user_id == str(user.id), Tag.name == tag)
        )
    notes = session.scalars(query.order_by(Note.updated_at.desc())).all()
    return [note_response(session, n) for n in notes]


@router.get(
    "/search",
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
    },
)
def search_notes(
    query: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> list[NoteResponse]:
    """AC-016: a note removed by DELETE /notes/{id} no longer appears in a search,
    since the search reads from the same `notes` table every other view does.
    """
    return search_user_notes(session, user=user, query=query)


def search_user_notes(session: Session, *, user: User, query: str) -> list[NoteResponse]:
    notes = session.scalars(
        select(Note)
        .where(Note.user_id == str(user.id), Note.content.ilike(f"%{query}%"))
        .order_by(Note.updated_at.desc())
    ).all()
    return [note_response(session, n) for n in notes]


@router.get(
    "/{id}",
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
        NOTE_NOT_FOUND.status_code: {"description": NOTE_NOT_FOUND.message},
    },
)
def get_note(
    id: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> NoteResponse:
    """AC-020: read one note's full plain-text content; refused for another user's note."""
    return fetch_note(session, user=user, note_id=id)


def fetch_note(session: Session, *, user: User, note_id: str) -> NoteResponse:
    """The logic behind GET /notes/{id}, callable directly from the unit tests.

    AC-020: the full plain-text content of a note the caller owns is returned as-is.
    A note that does not exist, or that belongs to someone else, is refused with the
    same NOTE_NOT_FOUND response: the caller is never told the note exists under
    another account.
    """
    note = session.scalars(
        select(Note).where(Note.id == note_id, Note.user_id == str(user.id))
    ).first()
    if note is None:
        raise HTTPException(
            NOTE_NOT_FOUND.status_code,
            detail={"code": NOTE_NOT_FOUND.code, "message": NOTE_NOT_FOUND.message},
        )
    return note_response(session, note)


_UNSET = object()
"""Distinguishes 'folder_id omitted' (leave unchanged) from 'folder_id: null' (unfile)."""


@router.put(
    "/{id}",
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
        NOTE_NOT_FOUND.status_code: {"description": NOTE_NOT_FOUND.message},
        NOTE_CONTENT_REQUIRED.status_code: {"description": NOTE_CONTENT_REQUIRED.message},
        FOLDER_NOT_FOUND.status_code: {"description": FOLDER_NOT_FOUND.message},
    },
)
def update_note(
    id: str,
    body: NoteUpdateRequest,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> NoteResponse:
    """AC-007: refused with 401 for a session that is expired or revoked, same as
    every other notes endpoint -- enforced by `current_user`, before anything here
    runs. AC-013: a change to `content` is stored and returned as plain text.
    AC-021 / AC-023: `folder_id` moves, or (sent as null) removes, the note's folder;
    omitting the field entirely leaves it unchanged."""
    folder_id = body.folder_id if "folder_id" in body.model_fields_set else _UNSET
    return edit_note(session, user=user, note_id=id, content=body.content, folder_id=folder_id)


def edit_note(
    session: Session,
    *,
    user: User,
    note_id: str,
    content: str | None,
    folder_id: str | None | object = _UNSET,
) -> NoteResponse:
    note = session.scalars(
        select(Note).where(Note.id == note_id, Note.user_id == str(user.id))
    ).first()
    if note is None:
        raise HTTPException(
            NOTE_NOT_FOUND.status_code,
            detail={"code": NOTE_NOT_FOUND.code, "message": NOTE_NOT_FOUND.message},
        )
    if content is not None:
        if not content.strip():
            raise HTTPException(
                NOTE_CONTENT_REQUIRED.status_code,
                detail={
                    "code": NOTE_CONTENT_REQUIRED.code,
                    "message": NOTE_CONTENT_REQUIRED.message,
                },
            )
        note.content = content
        note.updated_at = datetime.now(UTC)
    if folder_id is not _UNSET:
        if folder_id is not None:
            owned = session.scalars(
                select(Folder).where(Folder.id == folder_id, Folder.user_id == str(user.id))
            ).first()
            if owned is None:
                raise HTTPException(
                    FOLDER_NOT_FOUND.status_code,
                    detail={
                        "code": FOLDER_NOT_FOUND.code,
                        "message": FOLDER_NOT_FOUND.message,
                    },
                )
        note.folder_id = folder_id
    session.commit()
    session.refresh(note)
    return note_response(session, note)


@router.delete(
    "/{id}",
    status_code=204,
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
        NOTE_NOT_FOUND.status_code: {"description": NOTE_NOT_FOUND.message},
    },
)
def delete_note(
    id: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> None:
    """AC-016 / AC-017: remove a note the signed-in user owns."""
    remove_note(session, user=user, note_id=id)


def remove_note(session: Session, *, user: User, note_id: str) -> None:
    """The logic behind DELETE /notes/{id}, callable directly from the unit tests.

    AC-016: a note the caller owns is fully removed, so it no longer appears in
    the list, reading view or search results -- a row deleted from `notes` is
    gone from every one of those at once, since they all read from this table.
    A note that does not exist, or that belongs to someone else, is refused with
    the same NOTE_NOT_FOUND response: the caller is never told the note exists
    under another account.
    AC-017: cancelling the confirmation keeps the note -- enforced by the
    frontend never calling this endpoint until the caller confirms, so every
    call here is a confirmed delete and nothing is removed otherwise.
    """
    note = session.scalars(
        select(Note).where(Note.id == note_id, Note.user_id == str(user.id))
    ).first()
    if note is None:
        raise HTTPException(
            NOTE_NOT_FOUND.status_code,
            detail={"code": NOTE_NOT_FOUND.code, "message": NOTE_NOT_FOUND.message},
        )
    session.delete(note)
    session.commit()
