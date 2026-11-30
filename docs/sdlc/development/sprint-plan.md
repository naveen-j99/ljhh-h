# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Authentication, sessions, and core note create/read/delete

Capacity: 20 points · Committed: 20

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Register a new account with email and password | 5 | backend-agent | — |
| US-002 | Story | Sign in to my account | 3 | backend-agent | US-001 |
| US-003 | Story | Stay signed in and sign out securely | 5 | backend-agent | US-002 |
| US-005 | Story | Create a plain-text note | 3 | frontend-agent | US-002 |
| US-007 | Story | Delete a note | 2 | frontend-agent | US-005 |
| US-009 | Story | Open and read a note | 2 | frontend-agent | US-005 |

## Sprint 2: Sprint 2

Note privacy enforcement, editing, listing, folders and tags

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-004 | Story | Keep notes private to my account | 3 | backend-agent | US-002, US-005 |
| US-006 | Story | Edit an existing note | 3 | frontend-agent | US-005 |
| US-008 | Story | View my list of notes | 3 | frontend-agent | US-005 |
| US-010 | Story | Organise notes into folders | 5 | backend-agent | US-005 |
| US-011 | Story | Organise notes with tags | 5 | backend-agent | US-005 |

## Sprint 3: Sprint 3

Full-text search, cross-device sync validation, responsive layout

Capacity: 20 points · Committed: 10

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-012 | Story | Search the full text of my notes | 5 | backend-agent | US-004, US-005 |
| US-013 | Story | See my notes on any signed-in device | 2 | backend-agent | US-005 |
| US-014 | Story | Use the app on desktop and mobile browsers | 3 | frontend-agent | US-008, US-009 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
