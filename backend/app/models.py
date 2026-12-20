"""SQLAlchemy models: one class per entity in the approved data model."""

from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), nullable=False)
    # AC-001: a freshly registered account starts unconfirmed; POST /auth/confirm flips it.
    email_confirmed: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class EmailToken(Base):
    """A one-time token emailed to a user, consumed by POST /auth/confirm.

    Only the token's hash is stored (same reasoning as a password): the plain token lives
    only in the emailed link and in memory for the one request that sends it.
    """

    __tablename__ = "email_tokens"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    token_hash: Mapped[str] = mapped_column(String(64), nullable=False, unique=True)
    purpose: Mapped[str] = mapped_column(String(50), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class Folder(Base):
    """A folder (US-010): one row per folder POST /folders creates.

    AC-021 / AC-022: scoped to the user that created it -- GET /folders and the
    `folder` filter on GET /notes only ever look at rows this user owns.
    """

    __tablename__ = "folders"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class Note(Base):
    """A plain-text note (US-005): one row per note POST /notes creates.

    AC-013: `content` is stored exactly as typed, with no rich-text interpretation,
    so showing it back is just displaying the stored string as plain text.
    """

    __tablename__ = "notes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    content: Mapped[str] = mapped_column(String(10000), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    # AC-018: GET /notes orders by this, most recently updated first. Set to
    # `created_at`'s value when the note is made, and bumped on every edit.
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    # AC-021 / AC-023: the folder this note currently belongs to, or null when the
    # note is unfiled. Set on PUT /notes/{id} and cleared when that folder is
    # deleted (DELETE /folders/{id}), so a note is never left pointing at a row
    # that no longer exists.
    folder_id: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("folders.id"), nullable=True
    )


class Tag(Base):
    """A tag (US-011): one row per distinct tag name the signed-in user has used.

    AC-024: created the first time POST /notes/{id}/tags names a tag the user has
    never used before, and reused (by name, scoped to `user_id`) every time after --
    two users, or the same user twice, never share a row even with the same `name`.
    """

    __tablename__ = "tags"
    __table_args__ = (UniqueConstraint("user_id", "name", name="uq_tags_user_id_name"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class NoteTag(Base):
    """Links a note to a tag it carries (US-011): one row per note/tag pair.

    AC-024: POST /notes/{id}/tags adds a row here. AC-025: GET /notes?tag= and
    GET /tags both read it to say which notes carry a tag. AC-026: DELETE
    /notes/{id}/tags/{tag_id} removes the row, so the note no longer carries that
    tag anywhere this table is read.
    """

    __tablename__ = "note_tags"

    note_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("notes.id"), primary_key=True, nullable=False
    )
    tag_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("tags.id"), primary_key=True, nullable=False
    )


class UserSession(Base):
    """A signed-in session (US-003): one row per token POST /auth/login issues.

    Looked up by its id (the token's `jti` claim) on every authenticated request, so a
    session is refused once POST /auth/logout sets `revoked_at` (AC-006) or once
    `expires_at` has passed (AC-007), without needing to change the token itself.
    """

    __tablename__ = "sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, nullable=False)
    # No ForeignKey("users.id") here: current_user() (app/auth.py) must refuse a
    # session that names no existing user with a 401, not a database error, so the
    # column cannot refuse to hold a user_id the users table no longer has a row for.
    user_id: Mapped[str] = mapped_column(String(36), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
