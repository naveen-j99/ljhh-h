"""Note creation (US-005): POST /notes.

AC-011: a signed-in user saves a note and it is attached to their account.
AC-012: content that is empty, or only whitespace, is refused rather than stored.
AC-013: content is stored and returned exactly as typed, with no rich-text
interpretation -- plain text in, plain text out.
"""

from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.errors import NOTE_CONTENT_REQUIRED, SESSION_REQUIRED
from app.models import Note, User
from app.schemas import NoteCreateRequest, NoteResponse

router = APIRouter(prefix="/notes", tags=["Notes"])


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
    return NoteResponse(id=note.id, content=note.content, created_at=note.created_at)
