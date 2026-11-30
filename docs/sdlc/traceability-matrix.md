# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Register a new account with email and password | US-001 | 1 | POST /auth/confirm, POST /auth/register, api, db, email, email_tokens, users | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-002 | EPIC-001 | Sign in to my account | US-002 | 1 | POST /auth/login, api, db, sessions, users | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-003 | EPIC-001 | Stay signed in and sign out securely | US-003 | 1 | POST /auth/logout, api, db, sessions | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-004 | EPIC-001 | Keep notes private to my account | US-004 | 2 | GET /notes, GET /notes/{id}, api, db, notes, users | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-005 | EPIC-002 | Create a plain-text note | US-005 | 1 | POST /notes, api, db, notes, web | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-006 | EPIC-002 | Edit an existing note | US-006 | 2 | PUT /notes/{id}, api, db, notes, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-007 | EPIC-002 | Delete a note | US-007 | 1 | DELETE /notes/{id}, api, db, notes, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-008 | EPIC-003 | View my list of notes | US-008 | 2 | GET /notes, api, notes, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-009 | EPIC-003 | Open and read a note | US-009 | 1 | GET /notes/{id}, api, notes, web | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-010 | EPIC-004 | Organise notes into folders | US-010 | 2 | DELETE /folders/{id}, GET /folders, POST /folders, api, db, folders, notes, web | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-011 | EPIC-004 | Organise notes with tags | US-011 | 2 | DELETE /notes/{id}/tags/{tag_id}, GET /tags, POST /notes/{id}/tags, api, db, note_tags, notes, tags, web | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-012 | EPIC-005 | Search the full text of my notes | US-012 | 3 | GET /notes/search, api, db, notes, web | — | — | not started | not run | 0 | No tests | 0/4 tested · 0/4 passing | — |
| US-013 | EPIC-006 | See my notes on any signed-in device | US-013 | 3 | GET /notes, api, db, notes | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-014 | EPIC-007 | Use the app on desktop and mobile browsers | US-014 | 3 | web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
<!-- sdlc:auto:end matrix -->
