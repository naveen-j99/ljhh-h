<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI 0.115 for Backend

Status: Accepted  
Date: 2026-11-30

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI 0.115
- Django REST Framework
- Flask

## Decision Outcome

Chosen option: FastAPI 0.115, because Approved stack. Provides built-in request validation and dependency-injected auth that cleanly enforces owner-scoped note access and session validation for the small, well-defined endpoint set.

## Consequences

Minimal framework means auth session storage and email flows are assembled explicitly rather than provided out of the box.
<!-- sdlc:auto:end adr -->