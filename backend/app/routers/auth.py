"""Registration and email confirmation (US-001): POST /auth/register, POST /auth/confirm.

Sign-in (POST /auth/login, GET /auth/me) stays in app/auth.py, the scaffold's test kit;
this router only owns the two endpoints this story adds.
"""

import hashlib
import re
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, hash_password
from app.database import get_db
from app.errors import EMAIL_ALREADY_REGISTERED, INVALID_CONFIRMATION_TOKEN, INVALID_REGISTRATION
from app.mail import send_confirmation_email
from app.models import EmailToken, User
from app.schemas import ConfirmRequest, ConfirmResponse, RegisterRequest, RegisterResponse

router = APIRouter(prefix="/auth", tags=["Auth"])

# Mirrors the registration form's own checks (frontend/src/screens/Register.tsx):
# a plausible address, and a password of at least 10 characters with a letter and a
# digit that is not simply the user's own email address.
_EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
_PASSWORD_MIN_LENGTH = 10
_CONFIRM_PURPOSE = "confirm_email"
_CONFIRMATION_TOKEN_LIFETIME = timedelta(hours=24)


def _invalid(field: str) -> HTTPException:
    """AC-003: refuse with INVALID_REGISTRATION, naming the field that needs fixing."""
    return HTTPException(
        INVALID_REGISTRATION.status_code,
        detail={
            "code": INVALID_REGISTRATION.code,
            "message": INVALID_REGISTRATION.message,
            "field": field,
        },
    )


def _already_registered() -> HTTPException:
    return HTTPException(
        EMAIL_ALREADY_REGISTERED.status_code,
        detail={"code": EMAIL_ALREADY_REGISTERED.code, "message": EMAIL_ALREADY_REGISTERED.message},
    )


def is_valid_email(email: str) -> bool:
    return bool(email) and bool(_EMAIL_PATTERN.match(email))


def is_valid_password(password: str, email: str) -> bool:
    if len(password) < _PASSWORD_MIN_LENGTH:
        return False
    if not re.search(r"[A-Za-z]", password):
        return False
    if not re.search(r"[0-9]", password):
        return False
    return password.strip().lower() != email.strip().lower()


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def find_by_email(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()


@router.post(
    "/register",
    status_code=201,
    responses={
        EMAIL_ALREADY_REGISTERED.status_code: {"description": EMAIL_ALREADY_REGISTERED.message},
        INVALID_REGISTRATION.status_code: {"description": INVALID_REGISTRATION.message},
    },
)
def register(
    body: RegisterRequest, session: Annotated[Session, Depends(get_db)]
) -> RegisterResponse:
    """AC-001: create the account, hash the password, send the confirmation email.

    AC-002: refuse a duplicate email with EMAIL_ALREADY_REGISTERED, and nothing more.
    AC-003: refuse an invalid email or a password missing the minimum requirements
    with INVALID_REGISTRATION, naming the field.
    """
    email = body.email.strip().lower()
    if not is_valid_email(email):
        raise _invalid("email")
    if not is_valid_password(body.password, email):
        raise _invalid("password")

    if find_by_email(session, email) is not None:
        raise _already_registered()

    user = User(
        id=str(uuid4()),
        email=email,
        password_hash=hash_password(body.password),
        role=USER_ROLE,
    )
    session.add(user)
    try:
        session.flush()
    except IntegrityError:
        session.rollback()
        raise _already_registered() from None

    token = secrets.token_urlsafe(32)
    session.add(
        EmailToken(
            id=str(uuid4()),
            user_id=user.id,
            token_hash=_hash_token(token),
            purpose=_CONFIRM_PURPOSE,
            expires_at=datetime.now(UTC) + _CONFIRMATION_TOKEN_LIFETIME,
        )
    )
    session.commit()

    send_confirmation_email(email, token)

    return RegisterResponse()


@router.post(
    "/confirm",
    responses={
        INVALID_CONFIRMATION_TOKEN.status_code: {"description": INVALID_CONFIRMATION_TOKEN.message},
    },
)
def confirm(body: ConfirmRequest, session: Annotated[Session, Depends(get_db)]) -> ConfirmResponse:
    """Confirm the email address the emailed token was issued for."""
    token_hash = _hash_token(body.token)
    record = session.scalars(
        select(EmailToken).where(
            EmailToken.token_hash == token_hash,
            EmailToken.purpose == _CONFIRM_PURPOSE,
        )
    ).first()

    now = datetime.now(UTC)
    expires_at = record.expires_at if record is not None else None
    if expires_at is not None and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=UTC)

    if record is None or record.used_at is not None or expires_at is None or expires_at < now:
        raise HTTPException(
            INVALID_CONFIRMATION_TOKEN.status_code,
            detail={
                "code": INVALID_CONFIRMATION_TOKEN.code,
                "message": INVALID_CONFIRMATION_TOKEN.message,
            },
        )

    user = session.get(User, record.user_id)
    if user is None:
        raise HTTPException(
            INVALID_CONFIRMATION_TOKEN.status_code,
            detail={
                "code": INVALID_CONFIRMATION_TOKEN.code,
                "message": INVALID_CONFIRMATION_TOKEN.message,
            },
        )

    record.used_at = now
    user.email_confirmed = True
    session.commit()

    return ConfirmResponse()
