<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-11-30

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Approved stack. One dependable central store for users, notes, folders and tags, with native tsvector full-text search covering the search feature and no extra search engine to run.

## Consequences

Full-text search is good at this scale but less feature-rich than a dedicated engine; accepted for a lightweight app (NFR-007).
<!-- sdlc:auto:end adr -->