# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/confirm | confirm | `backend/app/routers/auth.py:134` | Confirm the email address the emailed token was issued for. |
| POST | /auth/login | login | `backend/app/auth.py:172` | AC-004: issue an opaque session token for a matching email and password. |
| POST | /auth/logout | logout | `backend/app/routers/sessions.py:22` | — |
| GET | /auth/me | me | `backend/app/auth.py:199` | — |
| POST | /auth/register | register | `backend/app/routers/auth.py:78` | — |
| GET | /folders | list_folders | `backend/app/routers/folders.py:26` | — |
| POST | /folders | create_folder | `backend/app/routers/folders.py:47` | — |
| DELETE | /folders/{id} | delete_folder | `backend/app/routers/folders.py:83` | — |
| GET | /health | health | `backend/app/main.py:97` | Liveness probe, and the only route here that is not a stub. |
| GET | /notes | list_notes | `backend/app/routers/notes.py:87` | — |
| POST | /notes | create_note | `backend/app/routers/notes.py:51` | — |
| GET | /notes/search | search_notes | `backend/app/routers/notes.py:145` | — |
| DELETE | /notes/{id} | delete_note | `backend/app/routers/notes.py:280` | — |
| GET | /notes/{id} | get_note | `backend/app/routers/notes.py:171` | — |
| PUT | /notes/{id} | update_note | `backend/app/routers/notes.py:210` | — |
| POST | /notes/{id}/tags | add_tag | `backend/app/routers/tags.py:62` | — |
| DELETE | /notes/{id}/tags/{tag_id} | remove_tag | `backend/app/routers/tags.py:104` | — |
| GET | /tags | list_tags | `backend/app/routers/tags.py:27` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- POST /auth/password-reset/confirm
- POST /auth/password-reset/request

**Code only:**

- GET /auth/me
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `dfcb823`
<!-- sdlc:auto:end source -->
