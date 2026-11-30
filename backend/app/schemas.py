"""Pydantic request and response models.

One pair per entity in the approved data model, plus the placeholder every
generated route returns until it has been implemented. Every model is an ApiModel,
so its JSON uses camelCase names (app/api_model.py).
"""

from app.api_model import ApiModel


class StubResponse(ApiModel):
    """What a generated route returns until someone implements it.

    A stub that returns a typed body rather than raising keeps the service
    startable and its OpenAPI document complete, so the frontend can be built
    against the agreed shape while the handlers are still being written.
    """

    endpoint: str
    status: str = "not_implemented"
    detail: str = "Scaffolded from the approved API spec; no behaviour yet."


class UserCreate(ApiModel):
    email: str
    role: str


class UserRead(ApiModel):
    id: str
    email: str
    role: str


class RegisterRequest(ApiModel):
    """Body of POST /auth/register."""

    email: str
    password: str


class RegisterResponse(ApiModel):
    """201 body of POST /auth/register.

    Generic on purpose (NFR-004): it never says whether the email already had an
    account, only that a confirmation email is on its way when registration succeeds.
    """

    message: str = "Check your email to confirm your account."


class ConfirmRequest(ApiModel):
    """Body of POST /auth/confirm."""

    token: str


class ConfirmResponse(ApiModel):
    """200 body of POST /auth/confirm."""

    confirmed: bool = True


class LogoutResponse(ApiModel):
    """200 body of POST /auth/logout.

    AC-006: confirms the session was revoked; it carries nothing else because the
    caller already knows which session it asked to end.
    """

    message: str = "Signed out."
