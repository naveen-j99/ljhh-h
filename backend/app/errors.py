"""Error codes the routes in app/routers/ declare and raise.

One constant per error an endpoint returns: its HTTP status and a short, generic
message. Keeping them here, rather than inline in each route, means the same wording
reaches every caller of a given failure and the OpenAPI document stays in sync with
what the handler actually raises.
"""

from dataclasses import dataclass

from fastapi import status


@dataclass(frozen=True)
class ErrorCode:
    code: str
    status_code: int
    message: str


# AC-002 / NFR-004: registration never reveals any account detail beyond the fact
# that the email is already registered.
EMAIL_ALREADY_REGISTERED = ErrorCode(
    code="EMAIL_ALREADY_REGISTERED",
    status_code=status.HTTP_409_CONFLICT,
    message="This email is already registered.",
)

# AC-003: invalid email format or a password that misses the minimum requirements.
INVALID_REGISTRATION = ErrorCode(
    code="INVALID_REGISTRATION",
    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
    message="Check the highlighted field and try again.",
)

# Raised by /auth/confirm when the token is unknown, already used, or expired.
INVALID_CONFIRMATION_TOKEN = ErrorCode(
    code="INVALID_CONFIRMATION_TOKEN",
    status_code=status.HTTP_400_BAD_REQUEST,
    message="This confirmation link is invalid or has expired.",
)

# AC-005 / NFR-004: a sign-in that does not match an account is refused with a message
# that never reveals whether the email exists.
INVALID_CREDENTIALS = ErrorCode(
    code="INVALID_CREDENTIALS",
    status_code=status.HTTP_401_UNAUTHORIZED,
    message="Wrong email or password.",
)

# AC-007 / AC-008: no session, an expired one, or one already revoked by logout -- the
# caller is sent to sign in again before it can view or edit notes.
SESSION_REQUIRED = ErrorCode(
    code="SESSION_REQUIRED",
    status_code=status.HTTP_401_UNAUTHORIZED,
    message="Sign in first.",
)

# AC-012: a note saved with no content (or only whitespace) is refused rather than
# stored, so the caller is prompted to add content before it is saved.
NOTE_CONTENT_REQUIRED = ErrorCode(
    code="NOTE_CONTENT_REQUIRED",
    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
    message="Add some content before saving the note.",
)

# AC-016: deleting a note that does not exist, or that is not owned by the caller,
# is refused rather than silently ignored -- it never reveals whether some other
# account owns a note with that id.
NOTE_NOT_FOUND = ErrorCode(
    code="NOTE_NOT_FOUND",
    status_code=status.HTTP_404_NOT_FOUND,
    message="This note could not be found.",
)

# AC-021: a folder with no name, or a name that is empty or only whitespace, is
# refused rather than stored.
FOLDER_NAME_REQUIRED = ErrorCode(
    code="FOLDER_NAME_REQUIRED",
    status_code=status.HTTP_400_BAD_REQUEST,
    message="A folder name is required.",
)

# AC-021 / AC-022: assigning a note to a folder that does not exist, filtering notes
# by a folder id the caller does not own, or deleting a folder that does not exist
# or is not owned by the caller, is refused rather than silently ignored -- it never
# reveals whether some other account owns a folder with that id.
FOLDER_NOT_FOUND = ErrorCode(
    code="FOLDER_NOT_FOUND",
    status_code=status.HTTP_404_NOT_FOUND,
    message="This folder could not be found.",
)

# AC-026: removing a tag that is not currently on the note (an unknown tag id, or one
# the note never carried) is refused rather than silently ignored.
TAG_NOT_FOUND = ErrorCode(
    code="TAG_NOT_FOUND",
    status_code=status.HTTP_404_NOT_FOUND,
    message="This tag could not be found on this note.",
)
