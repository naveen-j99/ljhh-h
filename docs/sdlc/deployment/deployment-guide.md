# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web SPA Host | AWS S3 + CloudFront (static SPA origin) | Static React 19 build | CDN edge cache | dev |
| Notes API | AWS (ECS Fargate or App Runner) | FastAPI 0.115 on Python 3.12 / Uvicorn | 1 small task (modest scale, NFR-007) | dev |
| Database | AWS RDS for PostgreSQL 16 | Managed PostgreSQL 16 | Single instance with automated backups | dev |
| SMTP Email | External SMTP server (SaaS) | SMTP | Provider-managed | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://pd30fbceafce1.dshared.amplifyapp.local

**Backend URL:** https://d30fbceafce1.local.awsapprunner.local

**Database:** PostgreSQL · aisdlc_d30fbceafce1

**Version:** 378772ebb660

**Commit:** `378772e`

**Finished:** 2026-11-30
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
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
<!-- sdlc:auto:end topology -->
