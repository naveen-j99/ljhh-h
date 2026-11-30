# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Each individual registers and signs in with email and password to reach a private account; notes are never shared between users.

Sessions are secured as checkable outcomes: passwords stored only in hashed form, sessions expire, and signing out ends the session. Assumption: email/password is the only sign-in method in v1 -- no social login, no multi-factor authentication, no payment or billing (app is free).

**Related:** US-001, US-002, US-003, US-004

### EPIC-002 · approved · source: planning:EPIC-002

Signed-in users manage their own plain-text notes: create, edit, and delete.

Assumption: notes are plain text only in v1 -- no rich-text formatting, checklists, or file/image attachments.

**Related:** US-005, US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

Signed-in users see a list of their own notes and can open any note to read it.

The list and reading view make it easy to find and read notes on both desktop and mobile.

**Related:** US-008, US-009

### EPIC-004 · approved · source: planning:EPIC-004

Users organise their notes using both folders and tags, and can browse or filter by either.

Assumption: the confirmed understanding specified grouping without choosing one scheme, so both folders and tags are provided.

**Related:** US-010, US-011

### EPIC-005 · approved · source: planning:EPIC-005

Signed-in users search the full text of their own notes and quickly open any matching note.

Search is limited to the signed-in user's notes.

**Related:** US-012

### EPIC-006 · approved · source: planning:EPIC-006

Notes are stored centrally so a user sees the same up-to-date notes on any device where they sign in.

Assumption: offline access and native apps are out of scope; access requires an internet connection and a signed-in browser session.

**Related:** US-013

### EPIC-007 · approved · source: planning:EPIC-007

The application is a responsive web app usable on desktop and mobile browsers, with layouts that adapt to screen size.

Assumption: browser-based access only; no native mobile or desktop apps and no offline mode.

**Related:** US-014
<!-- sdlc:auto:end narrative -->
