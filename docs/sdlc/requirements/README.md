# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK · approved · source: requirements:technology stack

Technology stack approved by the product owner for this lightweight notes app: FastAPI backend, AWS hosting, PostgreSQL database, React frontend.

- Backend: FastAPI 0.115 — chosen for lean, secure endpoints (register/sign-in, personal CRUD + search on notes) with built-in request validation; keeps a free, modest-scale app cheap to run and quick to extend.
- Cloud: AWS — hosts the web app, server, and PostgreSQL in one place with managed database options, suited to a small, low-maintenance product that needs to grow quietly.
- Database: PostgreSQL 16 — single dependable store ensuring notes are never lost or mixed between accounts; also provides full-text search natively, avoiding a separate search engine.
- Frontend: React 19 — single responsive web app, one codebase adapting to phone and desktop browsers for a fast typing/editing/searching experience. No native apps or offline mode required.

### REQ-SERVICES · approved · source: requirements:services

One runtime service is approved: an SMTP server for transactional email (confirmation and password reset).

- Email: SMTP server (SaaS) — needed because email/password sign-in requires confirming a new address and allowing password resets; SMTP is the simplest no-extra-cost option for a free app.
- Env vars / API keys required: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD (all to be stored as placeholders, e.g. <smtp-host>, <smtp-port>, <smtp-user>, <smtp-password> — never literal credentials).

### REQ-SCOPE · approved · source: requirements:scope

Defines what this version of the app will and will not do.

In scope: email/password registration and sign-in; create, edit, delete plain-text notes; personal notes list and reading view; organize notes into folders and tags; full-text search across a user's own notes; central storage so notes sync across a user's signed-in devices; responsive layout for desktop and mobile browsers.
Out of scope: offline access and native mobile/desktop apps.
Delivery scope: lightweight. Requirements version: 1.

### REQ-FEAT-001 · approved · source: requirements:Sign-in & accounts

Covers account registration, sign-in, session handling, and keeping each user's notes private.

- Register a new account: create an account with email + password meeting minimum requirements; refused with field-specific message if email already registered or email/password invalid.
- Sign in: registered user signs in with email+password and lands on notes list; non-matching credentials refused with a generic message.
- Stay signed in / sign out: session persists while working, ends on sign-out or expiry; user must re-authenticate afterward to view/edit notes.
- Keep notes private: each user sees only their own notes in lists, reading, search, organisation; requests for another account's note are refused.

### REQ-FEAT-002 · approved · source: requirements:Writing notes

Covers creating, editing, and deleting plain-text notes.

- Create a plain-text note: signed-in user creates a note saved to their account and shown in their list; empty notes handled per stated rule; any formatting markup stored/shown as plain text.
- Edit an existing note: user opens an owned note, changes plain-text content, saves it so updated content persists; leaving without saving keeps previously saved content.
- Delete a note: user deletes an owned note after confirming, removing it from list, reading view, and search; cancelling confirmation keeps the note.

### REQ-FEAT-003 · approved · source: requirements:Reading notes

Covers viewing the notes list and opening a note to read it.

- View my list of notes: signed-in user sees all their notes in a consistent order (e.g. most recently updated first) with enough shown to identify each; empty state invites creating the first note when none exist.
- Open and read a note: user selects a note from the list and reads its full plain-text content in a reading view.

### REQ-FEAT-004 · approved · source: requirements:Organising notes

Covers organising notes via folders and tags.

- Organise notes into folders: user creates folders, assigns notes to them, views a folder to see only its notes; a note can be moved between folders or removed from one.
- Organise notes with tags: user adds one or more tags to a note (saved and shown on it), filters by a tag to see only tagged notes; removing a tag drops the note from that tag's filter.

### REQ-FEAT-005 · approved · source: requirements:Searching notes

Covers full-text search restricted to the signed-in user's own notes.

- Search the content of my notes: signed-in user searches across the full text of their own notes, seeing all and only matching notes, or a clear 'no results' message when nothing matches. Any result can be selected to open the full note.

### REQ-FEAT-006 · approved · source: requirements:Using any device

Covers cross-device sync via central storage and a responsive layout for any screen size.

- See my notes on any device: notes stored centrally so a user sees the same latest saved version wherever they sign in; a note created/edited/deleted on one device shows the same way on another signed-in device.
- Responsive layout for any screen: app adapts layout to desktop and mobile browsers so list, reading, editing, organisation and search remain comfortable; on small screens, no horizontal scrolling or overlapping controls.

### NFR-001 · approved · source: requirements:NFR-001

Security: account passwords must be stored only as hashes, never in plain text.

Anyone with database access must not be able to read a user's password; passwords are stored only in hashed form.

**Related:** REQ-FEAT-001

### NFR-002 · approved · source: requirements:NFR-002

Privacy: a signed-in user may only ever see, search, or open their own notes.

Any request for a note belonging to another account is refused; no other user's notes are returned in lists or search results.

**Related:** REQ-FEAT-001, REQ-FEAT-005

### NFR-003 · approved · source: requirements:NFR-003

Security: sessions persist while working but become invalid on sign-out or expiry.

Any attempt to open a notes page or request notes data without a valid session is refused and the user is sent to sign in.

**Related:** REQ-FEAT-001

### NFR-004 · approved · source: requirements:NFR-004

Privacy: registration and sign-in responses must never reveal whether an email already has an account.

A failed sign-in shows a generic message; a duplicate registration says only that the email is already registered, without exposing any other account detail.

**Related:** REQ-FEAT-001

### NFR-005 · approved · source: requirements:NFR-005

Compatibility: all features must be usable in both desktop and mobile web browsers.

Layout adapts to screen size with no horizontal scrolling or overlapping controls on small screens.

**Related:** REQ-FEAT-006

### NFR-006 · approved · source: requirements:NFR-006

Performance: the app should feel quick while typing, editing, and searching notes.

Everyday note-taking should stay responsive; no specific performance targets stated beyond this quality expectation.

**Related:** REQ-FEAT-002, REQ-FEAT-005

### NFR-007 · approved · source: requirements:NFR-007

Scalability: accepted risk -- no special high-throughput or heavy-load handling in this version.

The product is built for a modest number of individual users; higher-scale handling is explicitly out of scope and accepted as a risk.

### NFR-008 · approved · source: requirements:NFR-008

Compliance: accepted risk -- no special regulatory or compliance controls beyond standard privacy expectations.

No industry-specific regulation was named for this project; only standard privacy expectations apply in this version.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-11-30

**Capabilities in scope:** Email and password account registration and sign-in, Create, edit and delete plain-text notes, Personal notes list and reading view, Organise notes into folders and tags, Full-text search across a user's notes, Central storage so notes sync across the user's signed-in devices, Responsive layout for desktop and mobile browsers

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | The server's whole job here is small and well-defined: register and sign in users, and let each person create, edit, delete, search and organise their own private notes. FastAPI is a lean, modern way to build exactly these kinds of secure data endpoints, with sign-in and request validation built into how it works, which keeps a free, modest-scale app cheap to run and quick to extend. |
| cloud | AWS | A free, central notes service that people reach from anywhere needs reliable always-on hosting with room to grow quietly as more individuals sign up. AWS covers all of it -- the web app, the server and the PostgreSQL database -- in one place, with a managed database option so you're not babysitting backups, which suits a small product you want to keep cheap and low-maintenance. |
| database | PostgreSQL | Every note belongs to one account and must sync reliably across that person's devices, so you need a dependable central store that never loses or mixes up who owns what -- PostgreSQL is built for exactly that. It also does the full-text search across notes you listed as a core feature on its own, so at your modest scale you get search without adding a separate search engine to run and pay for. |
| frontend | React | Your product is a single responsive web app that has to feel quick while people type, edit and search notes from both a phone browser and a desktop. React handles exactly this kind of interactive, one-screen-that-updates-in-place experience, and gives you one codebase that adapts to any screen size, which is what 'works on desktop and mobile browsers' means here. No native apps or offline mode are needed, so a straightforward web front end is the right fit. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Account Registration and Sign-in

Each individual registers and signs in with an email address and password to reach a private account. Notes belong to the signed-in account and are never shared with other users. Sessions are secured as checkable outcomes: passwords are stored only in hashed form, sessions expire, and signing out ends the session. Assumption: email/password is the only sign-in method in v1; there is no social login, no multi-factor authentication, and no payment or billing (the app is free).

### US-001: Register a new account with email and password

**Priority:** critical

> As a new visitor, I want to create an account using my email address and a password, so that I have a private place to keep my notes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the registration page and no account exists for my email | I submit a valid email address and a password that meets the stated minimum requirements | my account is created, my password is stored only in hashed form (never in plain text), and I am taken to my empty notes area |
| AC-002 | I am on the registration page | I submit an email address that already has an account | registration is refused and I am told the email is already registered, without revealing any other account detail |
| AC-003 | I am on the registration page | I submit an invalid email format or a password that does not meet the stated minimum requirements | registration is refused and I am shown which field needs to be corrected |

### US-002: Sign in to my account

**Priority:** critical

> As a registered user, I want to sign in with my email and password, so that I can access my private notes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have a registered account | I submit my correct email and password | I am signed in and taken to my notes list |
| AC-005 | I am on the sign-in page | I submit an email or password that does not match an account | sign-in is refused and I am shown a generic message that does not reveal whether the email exists |

### US-003: Stay signed in and sign out securely

**Priority:** high

> As a signed-in user, I want my session to persist while I work and to end when I sign out or it expires, so that my notes stay private on shared or unattended devices.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | I am signed in | I choose to sign out | my session ends and I must sign in again to view any notes |
| AC-007 | I have an active session | the session reaches its expiry | the session is no longer valid and I am required to sign in again before viewing or editing notes |
| AC-008 | I am not signed in or my session has expired | I try to open any notes page or request my notes data | access is refused and I am directed to sign in |

### US-004: Keep notes private to my account

**Priority:** critical

> As a signed-in user, I want only my own notes to be visible to me, so that no other user can read my notes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | two separate users each have their own notes | one user is signed in and views their notes list or searches | only that user's notes are shown and no other user's notes are ever returned |
| AC-010 | I am signed in | I request a note that belongs to a different account | the request is refused and the note is not shown |

## EPIC-002: Create, Edit and Delete Notes

Signed-in users manage their own plain-text notes: creating new notes, editing existing ones, and deleting notes they no longer need. Assumption: notes are plain text only in v1 — no rich-text formatting, checklists, or file/image attachments.

### US-005: Create a plain-text note

**Priority:** critical

> As a signed-in user, I want to create a new plain-text note, so that I can capture something I want to remember.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | I am signed in | I create a new note and enter plain-text content | the note is saved to my account and appears in my notes list |
| AC-012 | I am creating a note | I save it with no content | I am prompted to add content before it is saved, or an empty note is clearly handled per the stated rule, and nothing invalid is stored |
| AC-013 | I type formatting such as bold or bullet markup | I save the note | the content is stored and shown as plain text with no rich-text rendering, consistent with the plain-text-only scope |

### US-006: Edit an existing note

**Priority:** critical

> As a signed-in user, I want to change the content of a note I own, so that I can keep its information up to date.

| ID | Given | When | Then |
|---|---|---|---|
| AC-014 | I own an existing note | I open it, change the plain-text content and save | the updated content is stored and shown when I next open the note |
| AC-015 | I am editing a note | I make changes and leave without saving | the previously saved content is preserved according to the stated save behaviour |

### US-007: Delete a note

**Priority:** high

> As a signed-in user, I want to delete a note I no longer need, so that my notes area stays relevant.

| ID | Given | When | Then |
|---|---|---|---|
| AC-016 | I own a note | I choose to delete it and confirm | the note is removed from my account and no longer appears in my list, reading view or search results |
| AC-017 | I choose to delete a note | I am asked to confirm and cancel | the note is kept and nothing is removed |

## EPIC-003: Notes List and Reading View

Signed-in users see a list of their own notes and can open any note to read it. The list and reading view make it easy to find and read notes on both desktop and mobile.

### US-008: View my list of notes

**Priority:** high

> As a signed-in user, I want to see all of my notes in a list, so that I can find the one I want.

| ID | Given | When | Then |
|---|---|---|---|
| AC-018 | I am signed in and have one or more notes | I open the notes area | my notes are listed in a consistent order (for example most recently updated first) showing enough of each note to identify it |
| AC-019 | I am signed in and have no notes yet | I open the notes area | I see an empty state that invites me to create my first note |

### US-009: Open and read a note

**Priority:** high

> As a signed-in user, I want to open a note and read its full content, so that I can see everything it contains.

| ID | Given | When | Then |
|---|---|---|---|
| AC-020 | I am viewing my notes list | I select a note | its full plain-text content is displayed in a reading view |

## EPIC-004: Organise Notes with Folders and Tags

Users organise their notes using both folders and tags, and can browse or filter their notes by folder or tag. Assumption: the confirmed understanding specified grouping without choosing one scheme, so both folders and tags are provided.

### US-010: Organise notes into folders

**Priority:** high

> As a signed-in user, I want to place my notes into folders, so that I can group related notes together.

| ID | Given | When | Then |
|---|---|---|---|
| AC-021 | I am signed in | I create a folder and assign a note to it | the note shows as belonging to that folder and appears when I view that folder |
| AC-022 | I have folders | I select a folder | only my notes in that folder are shown |
| AC-023 | a note is in a folder | I move it to a different folder or remove it from the folder | the note's folder membership updates accordingly |

### US-011: Organise notes with tags

**Priority:** high

> As a signed-in user, I want to add one or more tags to a note, so that I can group and find notes across folders.

| ID | Given | When | Then |
|---|---|---|---|
| AC-024 | I am viewing or editing a note | I add one or more tags to it | the tags are saved with the note and shown on it |
| AC-025 | I have tagged notes | I filter by a tag | only my notes carrying that tag are shown |
| AC-026 | a note has a tag | I remove the tag | the note no longer carries that tag and no longer appears when filtering by it |

## EPIC-005: Full-text Search Across Notes

Signed-in users search the full text of their own notes and quickly open any matching note. Search is limited to the signed-in user's notes.

### US-012: Search the full text of my notes

**Priority:** high

> As a signed-in user, I want to search across the content of all my notes, so that I can quickly find a note by what it says.

| ID | Given | When | Then |
|---|---|---|---|
| AC-027 | I am signed in and have notes containing a given word | I search for that word | all and only my notes whose content matches are returned |
| AC-028 | I run a search | no note matches the search term | I am shown a clear 'no results' message |
| AC-029 | I run a search | matching notes are returned | I can select a result to open the full note |
| AC-030 | another user has notes matching my search term | I search | their notes are never included in my results |

## EPIC-006: Central Storage and Cross-device Sync

Notes are stored centrally so that a user sees the same up-to-date notes on any device where they sign in. Assumption: offline access and native apps are out of scope; access requires an internet connection and a signed-in browser session.

### US-013: See my notes on any signed-in device

**Priority:** high

> As a user with more than one device, I want my notes to be the same wherever I sign in, so that I can work from my phone or computer interchangeably.

| ID | Given | When | Then |
|---|---|---|---|
| AC-031 | I create or edit a note on one device | I sign in on another device and open my notes | I see the latest saved version of that note |
| AC-032 | I delete a note on one device | I view my notes on another signed-in device | the deleted note no longer appears |

## EPIC-007: Responsive Web Experience

The application is a responsive web app usable on desktop and mobile browsers, with layouts that adapt to screen size. Assumption: browser-based access only; no native mobile or desktop apps and no offline mode.

### US-014: Use the app on desktop and mobile browsers

**Priority:** high

> As a user on different screen sizes, I want the app to adapt to my desktop or mobile browser, so that I can read and manage notes comfortably on any device.

| ID | Given | When | Then |
|---|---|---|---|
| AC-033 | I open the app in a desktop browser | the pages load | the notes list, reading view, editing, organisation and search are all usable with a layout suited to a large screen |
| AC-034 | I open the app in a mobile browser | the pages load | the same features are usable with a layout that adapts to the smaller screen without horizontal scrolling or overlapping controls |
<!-- sdlc:auto:end epics -->
