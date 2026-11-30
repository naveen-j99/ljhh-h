"""Session termination (US-003): POST /auth/logout.

Sign-in and the session dependency stay in app/auth.py, the scaffold's test kit; this
router only owns the endpoint this story adds.
"""

from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import current_session
from app.database import get_db
from app.errors import SESSION_REQUIRED
from app.models import UserSession
from app.schemas import LogoutResponse

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post(
    "/logout",
    responses={
        SESSION_REQUIRED.status_code: {"description": SESSION_REQUIRED.message},
    },
)
def logout(
    active_session: Annotated[UserSession, Depends(current_session)],
    session: Annotated[Session, Depends(get_db)],
) -> LogoutResponse:
    """AC-006: revoke the current session so its token can no longer be used.

    `current_session` already refused a missing, expired or already-revoked session
    (AC-007, AC-008), so this only has to mark the row revoked.
    """
    active_session.revoked_at = datetime.now(UTC)
    session.commit()
    return LogoutResponse()
