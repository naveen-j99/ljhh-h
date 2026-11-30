# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `eca0529` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
"ljhh h" ("simple notes app") is a generated full-stack project from the Quorq AI SDLC platform, split into two independently runnable apps in one repo. `frontend/` is an approved, reviewed React 19 + Vite SPA that currently renders from seeded sample data rather than live API calls. `backend/` is a FastAPI 0.115 service that, because no architecture was approved yet, ships only a health check, an auth router (login/me), and typed 'stub' route scaffolding generated from an API spec; it persists through SQLAlchemy models and Alembic migrations, defaulting to local SQLite but designed for PostgreSQL 16 in deployment/tests.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for npm/Vite/React 19 tooling)
- Python 3.12
- pip
- Docker and docker-compose (to run the PostgreSQL 16 database used by backend tests/Playwright, per docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository.
2. cd frontend && npm install
3. cd backend && pip install -r requirements.txt
4. From the repo root, run `docker-compose up -d db` if you need a PostgreSQL database (e.g. for backend tests); otherwise the backend defaults to a local SQLite file (app.db).
5. Set environment variables as needed: DATABASE_URL (defaults to sqlite:///./app.db), ALLOWED_ORIGINS (comma-separated frontend origins for CORS), and on the frontend VITE_API_BASE_URL / VITE_API_PROJECT_ID (default to http://localhost:8000 and empty respectively).
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| frontend dev | `cd frontend && npm run dev` | Starts the Vite dev server for the React SPA. |
| backend dev | `cd backend && uvicorn app.main:app --reload` | Runs the FastAPI service; on startup it applies Alembic migrations and seeds users (app/seed.py). |
| db (docker) | `docker-compose up -d db` | Starts a PostgreSQL 16 container defined in docker-compose.yml, exposed on port 5432. |
| frontend preview | `cd frontend && npm run build && npm run preview` | Builds the SPA (no typechecking) and serves the production build. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `frontend/` | React 19 + Vite SPA; approved screens running on seeded data, API client, lint/test/e2e config. |
| `frontend/src` | App source: API client (api/), shared libs (lib/), entry point (main.tsx), styles. |
| `frontend/e2e` | Playwright acceptance tests and support fixtures. |
| `backend/` | FastAPI service: app code, Alembic migrations, tests, Dockerfile, requirements. |
| `backend/app` | Application package: main.py entrypoint, database.py, models.py, schemas.py, auth.py, routers/, seed.py. |
| `backend/alembic` | Alembic migration environment and versioned schema migrations. |
| `backend/tests` | Pytest unit and integration tests (e.g. auth, health). |
| `backend/scripts` | Utility scripts: export_openapi.py (generates OpenAPI spec for frontend codegen), smoke.py. |
| `.devcontainer/` | Devcontainer configuration for a consistent development environment. |
| `.quorq/` | Platform metadata (handoff.json) for the Quorq SDLC tooling. |
| `docker-compose.yml` | Defines the local PostgreSQL 16 database service used for tests/e2e. |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend routers follow a 'one router per architecture component that owns endpoints' pattern, registered in app/main.py.
- Unimplemented endpoints return a typed StubResponse (schemas.py) instead of raising, so the service stays startable with a complete OpenAPI document.
- All Pydantic models inherit ApiModel (app/api_model.py), giving request/response JSON camelCase field names.
- SQLAlchemy models (app/models.py) use typed Mapped columns with string UUID primary keys (e.g. User.id).
- Database schema changes go through Alembic migrations in backend/alembic/versions/, never SQLAlchemy create_all; the app runs migrations automatically on startup (app/main.py prepare_database).
- Frontend API calls go exclusively through the generated client in src/api/client.ts (produced via `npm run gen:api` from the backend's OpenAPI spec), not raw fetch.
- Frontend screens are organized one module per approved screen, with shared UI/icon vocabulary in src/lib/ui.tsx and src/lib/icons.tsx.
- Session auth token is stored in localStorage (frontend/src/lib/api.ts) and sent as a bearer token on API calls.
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| frontend unit tests | `cd frontend && npm test` | Runs Vitest component tests (jsdom), with JUnit and coverage reporting. |
| frontend e2e tests | `cd frontend && npm run test:e2e` | Runs Playwright acceptance tests from e2e/, booting the backend (uvicorn) and the built frontend unless E2E_BASE_URL is set. |
| frontend lint | `cd frontend && npm run lint` | Runs ESLint over the whole frontend app; must stay green as a development gate. |
| frontend typecheck | `cd frontend && npm run typecheck` | Runs `tsc --noEmit`; not enforced by `npm run build`, but worth fixing. |
| backend tests | `cd backend && pytest` | Runs unit and integration tests (tests/unit, tests/integration); requires PostgreSQL per TESTING.md, writes JUnit XML to reports/junit/pytest.xml. |
| backend lint | `cd backend && ruff check .` | Lints the backend Python code with Ruff. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| `pytest` fails or cannot connect to a database on PostgreSQL-dependent tests. | Start the database with `docker-compose up -d db` and set DATABASE_URL to point at it, then re-run `pytest` (see TESTING.md for details). |
| Frontend calls to the backend are blocked by the browser (CORS error). | Set the backend's ALLOWED_ORIGINS environment variable to include the frontend's origin (defaults to http://localhost:5173 / http://127.0.0.1:5173 in development). |
| `npm run build` succeeds but the app has type errors. | Run `npm run typecheck` separately; the build does not run `tsc`, so type errors must be checked explicitly. |
| Backend fails to start with an error about alembic.ini being missing. | Ensure alembic.ini and the alembic/ directory are present alongside backend/app (the Dockerfile copies both into the image). |
| Playwright e2e run fails to reach the backend. | Ensure backend/.venv has dependencies installed, since playwright.config.ts boots it via `.venv/bin/python -m uvicorn app.main:app`. |
<!-- sdlc:auto:end troubleshooting -->
