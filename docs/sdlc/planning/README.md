# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Covers account registration and sign-in so each individual reaches a private account via email and password.

Goal: individuals register and sign in with email/password to reach a private account; notes belong solely to the signed-in account. Sessions are secured: passwords stored only hashed, sessions expire, sign-out ends session. Assumption: email/password is the only v1 sign-in method -- no social login, no MFA, no payment/billing.

**Related:** US-001, US-002, US-003, US-004

### EPIC-002 · approved · source: planning:EPIC-002

Covers core note management: creating, editing, and deleting plain-text notes.

Goal: signed-in users manage their own plain-text notes -- create new notes, edit existing ones, delete notes no longer needed. Assumption: notes are plain text only in v1 -- no rich-text formatting, checklists, or file/image attachments.

**Related:** US-005, US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

Covers viewing a list of owned notes and opening any note to read its full content.

Goal: signed-in users see a list of their own notes and can open any note to read it; list and reading view designed to make finding and reading notes easy on both desktop and mobile.

**Related:** US-008, US-009

### EPIC-004 · approved · source: planning:EPIC-004

Covers organising notes via folders and tags, with browsing/filtering by either.

Goal: users organise notes using both folders and tags and can browse or filter by folder or tag. Assumption: confirmed understanding specified grouping without choosing one scheme, so both folders and tags are provided.

**Related:** US-010, US-011

### EPIC-005 · approved · source: planning:EPIC-005

Covers full-text search across a user's own notes.

Goal: signed-in users search the full text of their own notes and quickly open any matching note. Search is limited to the signed-in user's notes.

**Related:** US-012

### EPIC-006 · approved · source: planning:EPIC-006

Covers central storage so notes stay consistent across devices.

Goal: notes are stored centrally so a user sees the same up-to-date notes on any device where they sign in. Assumption: offline access and native apps are out of scope; access requires an internet connection and a signed-in browser session.

**Related:** US-013

### EPIC-007 · approved · source: planning:EPIC-007

Covers responsive web layout for desktop and mobile browsers.

Goal: the application is a responsive web app usable on desktop and mobile browsers, with layouts adapting to screen size. Assumption: browser-based access only -- no native mobile or desktop apps and no offline mode.

**Related:** US-014

### SPRINT-1 · approved · source: plan:SPRINT-1

Sprint 1 targets authentication, sessions, and core note create/read/delete, capacity 20 points.

Goal: Authentication, sessions, and core note create/read/delete. Capacity: 20. Plan version 1, approved.

**Related:** EPIC-001, US-001, US-002, US-003, US-004

### SPRINT-2 · approved · source: plan:SPRINT-2

Sprint 2 targets note privacy enforcement, editing, listing, folders and tags, capacity 20 points.

Goal: Note privacy enforcement, editing, listing, folders and tags. Capacity: 20. Plan version 1, approved.

**Related:** EPIC-002, EPIC-003, EPIC-004, US-005, US-006, US-007, US-008, US-009, US-010, US-011

### SPRINT-3 · approved · source: plan:SPRINT-3

Sprint 3 targets full-text search, cross-device sync validation, and responsive layout, capacity 20 points.

Goal: Full-text search, cross-device sync validation, responsive layout. Capacity: 20. Plan version 1, approved.

**Related:** EPIC-005, EPIC-006, EPIC-007, US-012, US-013, US-014
<!-- sdlc:auto:end narrative -->
