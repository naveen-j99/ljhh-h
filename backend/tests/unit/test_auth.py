"""Registration (US-001.1) and sign-in (US-002.1) service logic.

Calls the router functions directly against the test database session (tests/conftest.py)
rather than through HTTP: these are the registration and login *services*, not the
transport around them.
"""

import secrets
from datetime import UTC, datetime, timedelta
from uuid import uuid4

import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import (
    USER_ROLE,
    LoginRequest,
    current_session,
    current_user,
    ensure_user,
    login,
    verify_password,
)
from app.models import User, UserSession
from app.routers import auth as auth_router
from app.routers.auth import confirm, register
from app.routers.sessions import logout
from app.schemas import ConfirmRequest, RegisterRequest


def _password() -> str:
    """Meets every rule the registration form states: 10+ chars, a letter, a digit."""
    return "Abcdefg123"


def _email() -> str:
    """A fresh address, already lowercase, long enough to double as a valid password."""
    return f"unit-{uuid4().hex[:12]}@example.com"


def _credentials(token: str) -> HTTPAuthorizationCredentials:
    return HTTPAuthorizationCredentials(scheme="Bearer", credentials=token)


def _signed_in(db_session: Session) -> HTTPAuthorizationCredentials:
    """A fresh user, signed in through the real login service."""
    email = _email()
    pw = _password()
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    response = login(LoginRequest(email=email, password=pw), db_session)
    return _credentials(response.token)


def test_ac001_creates_account_with_hashed_password(db_session: Session) -> None:
    email = _email()
    pw = _password()

    response = register(RegisterRequest(email=email, password=pw), db_session)

    assert response.message
    user = db_session.scalars(select(User).where(User.email == email)).first()
    assert user is not None
    assert user.password_hash != pw
    assert verify_password(pw, user.password_hash)
    assert user.email_confirmed is False


def test_ac001_confirmation_email_token_confirms_the_account(
    db_session: Session, monkeypatch: pytest.MonkeyPatch
) -> None:
    sent: dict[str, str] = {}

    def fake_send(to: str, token: str) -> None:
        sent["to"] = to
        sent["token"] = token

    monkeypatch.setattr(auth_router, "send_confirmation_email", fake_send)

    email = _email()
    register(RegisterRequest(email=email, password=_password()), db_session)

    assert sent["to"] == email

    response = confirm(ConfirmRequest(token=sent["token"]), db_session)

    assert response.confirmed is True
    user = db_session.scalars(select(User).where(User.email == email)).first()
    assert user is not None
    assert user.email_confirmed is True


def test_confirm_rejects_an_unknown_token(db_session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        confirm(ConfirmRequest(token=secrets.token_urlsafe(32)), db_session)

    assert excinfo.value.status_code == 400


def test_ac002_rejects_a_taken_email(db_session: Session) -> None:
    email = _email()
    register(RegisterRequest(email=email, password=_password()), db_session)

    with pytest.raises(HTTPException) as excinfo:
        register(RegisterRequest(email=email, password=_password()), db_session)

    assert excinfo.value.status_code == 409
    # NFR-004: nothing beyond "already registered" is revealed.
    assert set(excinfo.value.detail) == {"code", "message"}


def test_ac002_rejects_a_taken_email_regardless_of_case(db_session: Session) -> None:
    email = _email()
    register(RegisterRequest(email=email, password=_password()), db_session)

    with pytest.raises(HTTPException) as excinfo:
        register(RegisterRequest(email=email.upper(), password=_password()), db_session)

    assert excinfo.value.status_code == 409


def test_ac003_rejects_an_invalid_email_format(db_session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        register(RegisterRequest(email="not-an-email", password=_password()), db_session)

    assert excinfo.value.status_code == 422
    assert excinfo.value.detail["field"] == "email"


@pytest.mark.parametrize(
    "password",
    [
        "short1A",  # under 10 characters
        "nodigitshere",  # no digit
        "1234567890",  # no letter
    ],
)
def test_ac003_rejects_a_password_missing_a_requirement(db_session: Session, password: str) -> None:
    with pytest.raises(HTTPException) as excinfo:
        register(RegisterRequest(email=_email(), password=password), db_session)

    assert excinfo.value.status_code == 422
    assert excinfo.value.detail["field"] == "password"


def test_ac003_rejects_a_password_equal_to_the_email(db_session: Session) -> None:
    email = _email()

    with pytest.raises(HTTPException) as excinfo:
        register(RegisterRequest(email=email, password=email), db_session)

    assert excinfo.value.status_code == 422
    assert excinfo.value.detail["field"] == "password"


def test_ac004_signs_in_with_correct_credentials(db_session: Session) -> None:
    email = _email()
    pw = _password()
    assert ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    response = login(LoginRequest(email=email, password=pw), db_session)

    assert response.token


def test_ac004_signs_in_regardless_of_email_case(db_session: Session) -> None:
    email = _email()
    pw = _password()
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    response = login(LoginRequest(email=email.upper(), password=pw), db_session)

    assert response.token


def test_ac005_rejects_an_unknown_email(db_session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        login(LoginRequest(email=_email(), password=_password()), db_session)

    assert excinfo.value.status_code == 401
    # NFR-004: nothing beyond the generic refusal is revealed.
    assert set(excinfo.value.detail) == {"code", "message"}


def test_ac005_rejects_a_wrong_password(db_session: Session) -> None:
    email = _email()
    pw = _password()
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    with pytest.raises(HTTPException) as excinfo:
        login(LoginRequest(email=email, password=pw + "x"), db_session)

    assert excinfo.value.status_code == 401
    assert set(excinfo.value.detail) == {"code", "message"}


def test_ac005_unknown_email_and_wrong_password_give_the_same_refusal(
    db_session: Session,
) -> None:
    """NFR-004: a caller cannot tell a wrong password from an unregistered email."""
    email = _email()
    pw = _password()
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    with pytest.raises(HTTPException) as unknown_email:
        login(LoginRequest(email=_email(), password=pw), db_session)
    with pytest.raises(HTTPException) as wrong_password:
        login(LoginRequest(email=email, password=pw + "x"), db_session)

    assert unknown_email.value.status_code == wrong_password.value.status_code == 401
    assert unknown_email.value.detail == wrong_password.value.detail


def test_ac006_logout_revokes_the_session(db_session: Session) -> None:
    creds = _signed_in(db_session)
    record = current_session(creds, db_session)

    response = logout(record, db_session)

    assert response.message
    assert record.revoked_at is not None


def test_ac006_a_revoked_session_can_no_longer_be_used(db_session: Session) -> None:
    creds = _signed_in(db_session)
    record = current_session(creds, db_session)
    logout(record, db_session)

    with pytest.raises(HTTPException) as excinfo:
        current_session(creds, db_session)

    assert excinfo.value.status_code == 401
    assert excinfo.value.detail["code"] == "SESSION_REQUIRED"


def test_ac007_rejects_a_session_past_its_expiry(db_session: Session) -> None:
    creds = _signed_in(db_session)
    record = current_session(creds, db_session)
    record.expires_at = datetime.now(UTC) - timedelta(seconds=1)
    db_session.flush()

    with pytest.raises(HTTPException) as excinfo:
        current_session(creds, db_session)

    assert excinfo.value.status_code == 401
    assert excinfo.value.detail["code"] == "SESSION_REQUIRED"


def test_ac007_accepts_a_session_still_within_its_expiry(db_session: Session) -> None:
    creds = _signed_in(db_session)

    record = current_session(creds, db_session)

    assert record.revoked_at is None


def test_ac008_rejects_a_request_with_no_token(db_session: Session) -> None:
    with pytest.raises(HTTPException) as excinfo:
        current_session(None, db_session)

    assert excinfo.value.status_code == 401
    assert excinfo.value.detail["code"] == "SESSION_REQUIRED"


def test_ac008_rejects_a_token_naming_an_unknown_session(db_session: Session) -> None:
    bogus = _credentials(secrets.token_urlsafe(16))

    with pytest.raises(HTTPException) as excinfo:
        current_session(bogus, db_session)

    assert excinfo.value.status_code == 401


def test_ac008_current_user_is_refused_for_a_session_with_no_matching_user(
    db_session: Session,
) -> None:
    orphan = UserSession(
        id=str(uuid4()),
        user_id=str(uuid4()),
        expires_at=datetime.now(UTC) + timedelta(hours=1),
    )
    db_session.add(orphan)
    db_session.flush()

    with pytest.raises(HTTPException) as excinfo:
        current_user(orphan, db_session)

    assert excinfo.value.status_code == 401
    assert excinfo.value.detail["code"] == "SESSION_REQUIRED"


def test_ac008_current_user_resolves_the_signed_in_user(db_session: Session) -> None:
    email = _email()
    pw = _password()
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    response = login(LoginRequest(email=email, password=pw), db_session)
    record = current_session(_credentials(response.token), db_session)

    user = current_user(record, db_session)

    assert user.email == email
