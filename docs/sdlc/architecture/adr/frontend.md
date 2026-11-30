<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-11-30

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19
- Vue
- Svelte

## Decision Outcome

Chosen option: React 19, because Approved stack. Built as a Vite-bundled responsive SPA that stores the opaque session token and sends it as Authorization: Bearer; one codebase adapts to desktop and mobile via responsive CSS (NFR-005).

## Consequences

A SPA needs the token kept client-side and attached to each request since the API is on a separate origin; acceptable for this free, modest-scale app.
<!-- sdlc:auto:end adr -->