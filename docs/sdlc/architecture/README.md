# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### COMP-WEB · approved · source: architecture:web

The Notes Web App is a responsive React 19 single-page app covering registration, sign-in, note CRUD, reading view, folders, tags and search.

Component: Notes Web App (SPA), React 19. Responsible for registration, sign-in, note create/edit/delete, reading view, folders, tags and search screens. Stores the opaque session token client-side and sends it as `Authorization: Bearer` on every API call (no cookies, since SPA and API are served from separate origins). Reads the API base URL from the VITE_API_BASE_URL environment variable. Built as a Vite-bundled SPA; one codebase adapts to desktop and mobile via responsive CSS.

**Related:** NFR-005

### COMP-API · approved · source: architecture:api

### COMP-API · approved · source: architecture:api

The Notes API is a stateless FastAPI service handling auth, session validation, and owner-scoped note/folder/tag operations.

Component: Notes API, FastAPI 0.115 on Python 3.12 / Uvicorn. Provides auth endpoints (register, sign-in, sign-out, email confirm, password reset), server-side session validation, and per-user CRUD, organisation (folders/tags) and full-text search of notes. Enforces that every note access is scoped to the signed-in owner.

### COMP-DB · approved · source: architecture:db

PostgreSQL 16 is the single durable store for all application data, with native full-text search and foreign-key-enforced ownership.

Component: Notes API Database, PostgreSQL 16. Durable central store for users, sessions, notes, folders and tags. Provides full-text search over note content via native tsvector indexing (no separate search engine). Enforces per-user ownership via foreign keys.

### COMP-EMAIL · approved · source: architecture:email

An external SaaS SMTP server sends transactional address-confirmation and password-reset emails.

Component: Transactional Email, SMTP server (SaaS). Sends address-confirmation emails (triggered by registration) and password-reset emails (triggered by password-reset request) on behalf of the Notes API.

### PATH-REGISTER-CONFIRM · approved · source: architecture:critical-path:Register and confirm account

End-to-end flow for a new visitor registering an account and confirming their email address.

New visitor registers with email and a password meeting minimum rules. Password is stored only as a bcrypt hash (never plaintext). Duplicate or invalid input is refused with a generic message that does not reveal whether the account already exists. On successful registration, a confirmation email is sent via the SMTP component; the user confirms via the emailed token at POST /auth/confirm.

**Related:** COMP-WEB, COMP-API, COMP-DB, COMP-EMAIL

### PATH-SIGNIN-SESSION · approved · source: architecture:critical-path:Sign in and establish session

End-to-end flow for a registered user signing in and the API establishing a server-side session.

Registered user signs in with email and password. On correct credentials, the API creates an opaque session token, persists it with an expiry in the sessions table, and returns the token in the response body (not a cookie, since web and API are cross-origin). Wrong credentials return a generic failure message that does not distinguish bad email from bad password.

**Related:** COMP-WEB, COMP-API, COMP-DB

### PATH-FTS-SEARCH · approved · source: architecture:critical-path:Full-text search of own notes

End-to-end flow for a signed-in user performing a full-text search restricted to their own notes.

Signed-in user submits a search query. The API validates the bearer session token, then queries the PostgreSQL full-text (tsvector) index filtered to the owner's user_id only, returning matching notes or an empty set if none match.

**Related:** COMP-WEB, COMP-API, COMP-DB

### DATA-MODEL · approved · source: architecture:entities

Relational schema of seven tables covering users, sessions, email tokens, folders, notes and tags, all scoped to an owning user.

Entities and fields as defined: users(id, email, password_hash, email_confirmed, created_at); sessions(token, user_id, created_at, expires_at, revoked_at); email_tokens(id, user_id, token_hash, purpose, expires_at, used_at) -- used for both confirmation and password-reset tokens; folders(id, user_id, name, created_at); notes(id, user_id, folder_id, title, content, search_vector, created_at, updated_at) -- search_vector is the tsvector column backing full-text search; tags(id, user_id, name); note_tags(note_id, tag_id) -- join table for the many-to-many note-tag relationship. Ownership is enforced via user_id foreign keys throughout.

**Related:** COMP-DB

### API-AUTH-ENDPOINTS · approved · source: architecture:endpoints:auth

Six auth endpoints cover registration, email confirmation, sign-in/out and password reset.

POST /auth/register - create account with email + password meeting minimum rules; sends confirmation email; refuses duplicate/invalid input with a generic message. POST /auth/confirm - confirm email address using the emailed token. POST /auth/login - sign in; returns opaque session token in body on success, generic failure otherwise. POST /auth/logout - revoke the current session so its token is no longer valid. POST /auth/password-reset/request - request a password reset email; always responds generically regardless of whether the email exists. POST /auth/password-reset/confirm - set a new password using the emailed reset token.

**Related:** COMP-API, PATH-REGISTER-CONFIRM, PATH-SIGNIN-SESSION

### API-NOTES-ENDPOINTS · approved · source: architecture:endpoints:notes

Six endpoints cover listing, creating, reading, updating, deleting and full-text searching a user's own notes.

GET /notes - list the signed-in user's notes, most recently updated first; supports folder and tag filters. POST /notes - create a plain-text note owned by the signed-in user. GET /notes/{id} - read one note's full content; refused if it belongs to another user. PUT /notes/{id} - update a note the user owns (content, title, folder). DELETE /notes/{id} - delete a note the user owns. GET /notes/search - full-text search across the signed-in user's own notes only.

**Related:** COMP-API, PATH-FTS-SEARCH, DATA-MODEL

### API-FOLDERS-ENDPOINTS · approved · source: architecture:endpoints:folders

Three endpoints manage a user's folders for organising notes.

GET /folders - list the user's folders. POST /folders - create a folder. DELETE /folders/{id} - delete a folder; its notes become unfiled (folder_id cleared) rather than deleted.

**Related:** COMP-API, DATA-MODEL

### API-TAGS-ENDPOINTS · approved · source: architecture:endpoints:tags

Three endpoints manage tags and their assignment to notes.

GET /tags - list the user's tags. POST /notes/{id}/tags - add a tag to a note, creating the tag if it doesn't already exist. DELETE /notes/{id}/tags/{tag_id} - remove a tag from a note.

**Related:** COMP-API, DATA-MODEL

### DEPLOY-TOPOLOGY · approved · source: architecture:deployment-nodes

Four-node AWS deployment: static SPA hosting, a containerised API, managed PostgreSQL, and an external SMTP provider.

Web SPA Host: AWS S3 + CloudFront serving the static React 19 build as the SPA origin. Notes API: AWS ECS Fargate or App Runner running FastAPI 0.115 on Python 3.12 / Uvicorn. Database: AWS RDS for PostgreSQL 16, managed. SMTP Email: external SaaS SMTP server reached over SMTP from the API.

**Related:** COMP-WEB, COMP-API, COMP-DB, COMP-EMAIL

### TECH-FRONTEND · approved · source: architecture:technology:Frontend

Frontend stack is React 19, approved over Vue and Svelte alternatives.

Decision: React 19 (alternatives considered: Vue, Svelte). Approved stack. Built as a Vite-bundled responsive SPA that stores the opaque session token and sends it as Authorization: Bearer; a single codebase adapts to desktop and mobile via responsive CSS, satisfying NFR-005.

**Related:** NFR-005, COMP-WEB

### TECH-BACKEND · approved · source: architecture:technology:Backend

Backend stack is FastAPI 0.115, approved over Django REST Framework and Flask alternatives.

Decision: FastAPI 0.115 (alternatives considered: Django REST Framework, Flask). Approved stack. Chosen for built-in request validation and dependency-injected auth that cleanly enforces owner-scoped note access and session validation across the small, well-defined endpoint set.

**Related:** COMP-API

### TECH-DATABASE · approved · source: architecture:technology:Database

Database stack is PostgreSQL 16, approved over MySQL and SQLite alternatives.

Decision: PostgreSQL 16 (alternatives considered: MySQL, SQLite). Approved stack. Serves as one dependable central store for users, notes, folders and tags, with native tsvector full-text search covering the search feature so no extra search engine is needed.

**Related:** COMP-DB

### TECH-CLOUD · approved · source: architecture:technology:Cloud

Cloud platform is AWS, approved over GCP and Azure alternatives.

Decision: AWS (alternatives considered: GCP, Azure). Approved stack. Hosts the static SPA (S3/CloudFront), the API container, and managed PostgreSQL (RDS) in one place, with automated backups and encryption at rest and in transit.

**Related:** COMP-WEB, COMP-API, COMP-DB
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web | Notes Web App (SPA) | React 19 | Responsive single-page app for registration, sign-in, note create/edit/delete, reading view, folders, tags and search; stores the session token and sends it as Authorization: Bearer on every API call. Reads API base URL from VITE_API_BASE_URL. | api |
| api | Notes API | FastAPI 0.115 | Stateless HTTP API for auth (register, sign-in, sign-out, email confirm, password reset), server-side session validation, and per-user CRUD, organisation and full-text search of notes. Enforces that every note access is scoped to the signed-in owner. | db, email |
| db | PostgreSQL Database | PostgreSQL 16 | Durable central store for users, sessions, notes, folders and tags; provides full-text search over note content via native tsvector indexing. Enforces ownership via foreign keys. | — |
| email | Transactional Email (SMTP) | SMTP server (SaaS) | Sends address-confirmation and password-reset emails via an external SMTP server. | — |

```mermaid
graph TD
  c_web["Notes Web App (SPA)"]
  c_api["Notes API"]
  c_db["PostgreSQL Database"]
  c_email["Transactional Email (SMTP)"]
  c_web --> c_api
  c_api --> c_db
  c_api --> c_email
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Register and confirm account

New visitor registers with email and a password meeting minimum rules. Password is stored only as a bcrypt hash. Duplicate or invalid input is refused without revealing account existence. A confirmation email is sent.

- **Components:** web, api, db, email
- **Modules:** auth.router, auth.service, auth.password, users.repository, email.sender
- **Key functions:** register(email, password), hash_password(password), validate_password_policy(password), send_confirmation_email(email, token)

```mermaid
sequenceDiagram
  participant U as Browser (SPA)
  participant A as Notes API
  participant D as PostgreSQL
  participant E as SMTP
  U->>A: POST /auth/register email, password
  A->>A: validate email and password policy
  A->>D: find user by email
  D-->>A: none or existing
  A->>A: hash password with bcrypt
  A->>D: insert user unconfirmed
  A->>E: send confirmation email with token
  A-->>U: 201 created - generic success
```

### Sign in and establish session

Registered user signs in; on correct credentials an opaque session token is created, persisted with an expiry, and returned in the response body. Wrong credentials return a generic failure.

- **Components:** web, api, db
- **Modules:** auth.router, auth.service, auth.password, sessions.repository
- **Key functions:** login(email, password), verify_password(password, hash), create_session(user_id), revoke_session(token)

```mermaid
sequenceDiagram
  participant U as Browser (SPA)
  participant A as Notes API
  participant D as PostgreSQL
  U->>A: POST /auth/login email, password
  A->>D: find user by email
  D-->>A: user or none
  A->>A: verify password hash
  A->>D: insert session with opaque token and expiry
  A-->>U: 200 token in body
  U->>U: store token and send as Bearer on each call
```

### Full-text search of own notes

Signed-in user searches note content; the API validates the bearer token, then queries PostgreSQL full-text index filtered to the owner only, returning matches or an empty set.

- **Components:** web, api, db
- **Modules:** auth.dependencies, notes.router, notes.service, notes.repository
- **Key functions:** get_current_user(authorization), search_notes(user_id, query)

```mermaid
sequenceDiagram
  participant U as Browser (SPA)
  participant A as Notes API
  participant D as PostgreSQL
  U->>A: GET /notes/search q=term Bearer token
  A->>D: load session by token and check expiry
  D-->>A: valid session with user_id
  A->>D: select notes where owner is user and tsvector matches term
  D-->>A: matching rows only for this user
  A-->>U: 200 results or empty list
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web SPA Host | AWS S3 + CloudFront (static SPA origin) | Static React 19 build | CDN edge cache | dev |
| Notes API | AWS (ECS Fargate or App Runner) | FastAPI 0.115 on Python 3.12 / Uvicorn | 1 small task (modest scale, NFR-007) | dev |
| Database | AWS RDS for PostgreSQL 16 | Managed PostgreSQL 16 | Single instance with automated backups | dev |
| SMTP Email | External SMTP server (SaaS) | SMTP | Provider-managed | dev |

| Source | Target | Protocol |
|---|---|---|
| Web SPA Host | Notes API | HTTPS |
| Notes API | Database | TLS (PostgreSQL wire) |
| Notes API | SMTP Email | SMTP over TLS |

```mermaid
graph LR
  n_Web_SPA_Host["Web SPA Host<br/>AWS S3 + CloudFront (static SPA origin)"]
  n_Notes_API["Notes API<br/>AWS (ECS Fargate or App Runner)"]
  n_Database["Database<br/>AWS RDS for PostgreSQL 16"]
  n_SMTP_Email["SMTP Email<br/>External SMTP server (SaaS)"]
  n_Web_SPA_Host -->|"HTTPS"| n_Notes_API
  n_Notes_API -->|"TLS (PostgreSQL wire)"| n_Database
  n_Notes_API -->|"SMTP over TLS"| n_SMTP_Email
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI 0.115 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
