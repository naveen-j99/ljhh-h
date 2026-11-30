"""Registration service (US-001.1): password hashing, duplicate refusal, field validation.

Calls the router functions directly against the test database session (tests/conftest.py)
rather than through HTTP: this is the registration *service*, not the transport around it.
"""

import secrets
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import verify_password
from app.models import User
from app.routers import auth as auth_router
from app.routers.auth import confirm, register
from app.schemas import ConfirmRequest, RegisterRequest


def _password() -> str:
    """Meets every rule the registration form states: 10+ chars, a letter, a digit."""
    return "Abcdefg123"


def _email() -> str:
    """A fresh address, already lowercase, long enough to double as a valid password."""
    return f"unit-{uuid4().hex[:12]}@example.com"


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
