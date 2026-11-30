<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-11-30

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- GCP
- Azure

## Decision Outcome

Chosen option: AWS, because Approved stack. Hosts the static SPA (S3/CloudFront), the API container and managed PostgreSQL (RDS) in one place with automated backups and encryption at rest/in transit.

## Consequences

Managed RDS costs more than self-hosting a database but removes backup/patching work, matching the low-maintenance goal.
<!-- sdlc:auto:end adr -->