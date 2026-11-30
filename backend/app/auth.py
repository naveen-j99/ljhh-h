"""Sign-in: an email and a password in, a bearer token out.

Part of the scaffold's test kit, so the seed script, the signed-in test client and the
smoke check have a real login from the first commit. The frontend and the API are on
different origins once deployed, so the token travels in the response body and comes back
as `Authorization: Bearer <token>`, never as a cookie.

JWT_SECRET_KEY signs the tokens. Without it (local runs, tests) a random key is made per
process, so tokens stop working on restart: fine anywhere except a deployed app, where the
platform always sets it.
"""

import os
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated, Any
from uuid import uuid4

import bcrypt
import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api_model import ApiModel
from app.database import get_db
from app.errors import INVALID_CREDENTIALS, SESSION_REQUIRED
from app.models import User, UserSession

ADMIN_ROLE = "admin"
USER_ROLE = "user"
TOKEN_LIFETIME = timedelta(hours=12)

_ALGORITHM = "HS256"
_SECRET = os.getenv("JWT_SECRET_KEY") or secrets.token_urlsafe(32)
_bearer = HTTPBearer(auto_error=False)
# The users table may come from the approved data model, so its key is read, not assumed:
# an integer key is made by the database, a text key here.
_KEY_COLUMN = User.__mapper__.primary_key[0]
_KEY = User.__mapper__.get_property_by_column(_KEY_COLUMN).key

router = APIRouter(prefix="/auth", tags=["Auth"])


class LoginRequest(ApiModel):
    email: str
    password: str


class LoginResponse(ApiModel):
    # "token", not "access_token": one word reads the same in camelCase, and it is a name
    # the platform's smoke check looks for.
    token: str


class CurrentUser(ApiModel):
    id: str
    email: str
    role: str


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except ValueError:  # not a bcrypt hash
        return False


def find_user(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()


def ensure_user(session: Session, *, email: str, password: str, role: str) -> bool:
    """Create the user unless one with this email exists. True when it was created."""
    if find_user(session, email) is not None:
        return False
    values: dict[str, Any] = {
        "email": email,
        "password_hash": hash_password(password),
        "role": role,
    }
    if _KEY_COLUMN.type.python_type is str:
        values[_KEY] = str(uuid4())
    session.add(User(**values))
    session.flush()
    return True


def issue_token(user: User, session: Session) -> str:
    """AC-004: issue a token for a session row this call creates in `sessions`.

    The token carries only the session's id (`jti`), not an expiry of its own: the
    `sessions` row is the one place that says whether the session is still good
    (AC-006, AC-007), so revoking or expiring it there is enough, with no need to
    touch the token.
    """
    now = datetime.now(UTC)
    session_id = str(uuid4())
    session.add(
        UserSession(
            id=session_id,
            user_id=str(getattr(user, _KEY)),
            expires_at=now + TOKEN_LIFETIME,
        )
    )
    session.commit()
    claims = {
        "sub": str(getattr(user, _KEY)),
        "role": user.role,
        "jti": session_id,
        "iat": now,
    }
    return jwt.encode(claims, _SECRET, algorithm=_ALGORITHM)


def _refused() -> HTTPException:
    return HTTPException(
        SESSION_REQUIRED.status_code,
        detail={"code": SESSION_REQUIRED.code, "message": SESSION_REQUIRED.message},
        headers={"WWW-Authenticate": "Bearer"},
    )


def current_session(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    session: Annotated[Session, Depends(get_db)],
) -> UserSession:
    """The session a bearer token names, fresh from `sessions` on every request.

    AC-008: no token at all is refused outright. AC-007: a token naming a session
    whose `expires_at` has passed is refused. AC-006: a token naming a session
    POST /auth/logout already revoked is refused the same way.
    """
    if credentials is None:
        raise _refused()
    try:
        claims = jwt.decode(credentials.credentials, _SECRET, algorithms=[_ALGORITHM])
        session_id = claims["jti"]
    except (jwt.PyJWTError, KeyError):
        raise _refused() from None
    record = session.get(UserSession, session_id)
    if record is None or record.revoked_at is not None:
        raise _refused()
    expires_at = record.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=UTC)
    if expires_at < datetime.now(UTC):
        raise _refused()
    return record


def current_user(
    active_session: Annotated[UserSession, Depends(current_session)],
    session: Annotated[Session, Depends(get_db)],
) -> User:
    """The signed-in user. Add `Depends(current_user)` to any route that needs one."""
    try:
        key = _KEY_COLUMN.type.python_type(active_session.user_id)
    except (TypeError, ValueError):
        raise _refused() from None
    user = session.get(User, key)
    if user is None:
        raise _refused()
    return user


@router.post(
    "/login",
    responses={
        INVALID_CREDENTIALS.status_code: {"description": INVALID_CREDENTIALS.message},
    },
)
def login(body: LoginRequest, session: Annotated[Session, Depends(get_db)]) -> LoginResponse:
    """AC-004: issue an opaque session token for a matching email and password.

    AC-005 / NFR-004: any mismatch -- unknown email or wrong password -- is refused with
    the same INVALID_CREDENTIALS response, so the caller cannot tell the two apart.
    """
    email = body.email.strip().lower()
    user = find_user(session, email)
    if user is None or not verify_password(body.password, user.password_hash or ""):
        # NFR-004: the body never says the password was wrong or that the email
        # exists, so a caller cannot tell "no such account" from "wrong password".
        raise HTTPException(
            INVALID_CREDENTIALS.status_code,
            detail={
                "code": INVALID_CREDENTIALS.code,
                "message": "Check your email and password and try again.",
            },
        )
    return LoginResponse(token=issue_token(user, session))


@router.get("/me")
def me(user: Annotated[User, Depends(current_user)]) -> CurrentUser:
    return CurrentUser(id=str(getattr(user, _KEY)), email=user.email, role=user.role)
