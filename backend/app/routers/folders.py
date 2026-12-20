"""Folder management (US-010): GET /folders, POST /folders, DELETE /folders/{id}.

AC-021: a folder a note is assigned to is what GET /notes?folder= and the note's own
`folderId` (app/schemas.py NoteResponse) report back.
AC-022: GET /folders lists only the signed-in user's own folders.
AC-023: deleting a folder does not delete the notes in it -- their `folder_id` is
cleared, so they become unfiled.
"""

from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.auth import current_user
from app.database import get_db
from app.errors import FOLDER_NAME_REQUIRED, FOLDER_NOT_FOUND, SESSION_REQUIRED
from app.models import Folder, Note, User
from app.schemas import FolderCreateRequest, FolderResponse

router = APIRouter(prefix="/folders", tags=["Folders"])


@router.get(
    "",
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
    },
)
def list_folders(
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> list[FolderResponse]:
    """AC-022: the signed-in user's folders."""
    return list_user_folders(session, user=user)


def list_user_folders(session: Session, *, user: User) -> list[FolderResponse]:
    folders = session.scalars(
        select(Folder).where(Folder.user_id == str(user.id)).order_by(Folder.created_at.asc())
    ).all()
    return [FolderResponse(id=f.id, name=f.name, created_at=f.created_at) for f in folders]


@router.post(
    "",
    status_code=201,
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
        FOLDER_NAME_REQUIRED.status_code: {"description": FOLDER_NAME_REQUIRED.message},
    },
)
def create_folder(
    body: FolderCreateRequest,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> FolderResponse:
    """AC-021: create a folder the signed-in user can then assign notes to."""
    return make_folder(session, user=user, name=body.name)


def make_folder(session: Session, *, user: User, name: str) -> FolderResponse:
    """AC-021: a folder with no name, or one that is empty or only whitespace, is
    refused rather than stored.
    """
    if not name.strip():
        raise HTTPException(
            FOLDER_NAME_REQUIRED.status_code,
            detail={
                "code": FOLDER_NAME_REQUIRED.code,
                "message": FOLDER_NAME_REQUIRED.message,
            },
        )
    folder = Folder(id=str(uuid4()), user_id=str(user.id), name=name)
    session.add(folder)
    session.commit()
    session.refresh(folder)
    return FolderResponse(id=folder.id, name=folder.name, created_at=folder.created_at)


@router.delete(
    "/{id}",
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
        FOLDER_NOT_FOUND.status_code: {"description": FOLDER_NOT_FOUND.message},
    },
)
def delete_folder(
    id: str,
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> None:
    """AC-023: delete a folder the signed-in user owns; its notes become unfiled."""
    remove_folder(session, user=user, folder_id=id)


def remove_folder(session: Session, *, user: User, folder_id: str) -> None:
    """AC-023: deleting a folder the caller owns clears `folder_id` on every note
    that was in it, so they become unfiled rather than disappearing. A folder that
    does not exist, or belongs to someone else, is refused with the same
    FOLDER_NOT_FOUND response: the caller is never told the folder exists under
    another account.
    """
    folder = session.scalars(
        select(Folder).where(Folder.id == folder_id, Folder.user_id == str(user.id))
    ).first()
    if folder is None:
        raise HTTPException(
            FOLDER_NOT_FOUND.status_code,
            detail={"code": FOLDER_NOT_FOUND.code, "message": FOLDER_NOT_FOUND.message},
        )
    session.execute(update(Note).where(Note.folder_id == folder.id).values(folder_id=None))
    session.delete(folder)
    session.commit()
