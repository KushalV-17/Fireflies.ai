# Fireflies meeting workspace

A Fireflies-inspired full stack assignment with a meeting library, timestamped transcripts, summaries, action items, and persistent meeting management.

## Run locally

Requires Node.js 20.9+ (Node 24 recommended) and Python 3.11+ (Python 3.14 used for development). Open two terminals from the project root.

Backend:

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.lock.txt
uvicorn app.main:app --reload --port 8000
```

Frontend:

```sh
cd frontend
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000 for the Fireflies-inspired homepage or http://localhost:3000/meetings for the functional workspace. API documentation: http://localhost:8000/docs. Health check: http://localhost:8000/health.

The backend defaults to `backend/meetings.db`. Six fictional meetings are seeded on the first launch. A persisted seed marker prevents deleted meetings from reappearing after restart. To create a completely fresh demo, stop the backend and delete the local database file (this removes all local changes).

## Features

- Responsive dark homepage inspired by the Fireflies website, with navigation, product preview, feature sections, and FAQ. All primary calls to action open the functional workspace.
- Responsive meeting library with title/participant search, participant and date filters, and newest/oldest sorting.
- Detail notebook with summary, topics, timestamped chapters, and editable action items.
- Placeholder player with play/pause, seek slider, active transcript highlighting, and click-to-seek.
- Transcript search with literal highlights and previous/next matching segment navigation.
- Create from pasted text, TXT, or WebVTT; edit meeting metadata; confirm deletion.
- Persistent action-item creation, editing, completion, and deletion.
- Markdown transcript and summary export, notifications, and clear failure/empty states.

## Project structure

```text
frontend/
  src/app/                   Next.js routes and global styles
  src/components/            Workspace shell and workflow components
  src/lib/                   Typed API client, models, formatting
  eslint.config.mjs          TypeScript and React lint checks
backend/
  app/api/                   HTTP route handlers
  app/services/              Transcript parsing and meeting creation
  app/models.py              Relational SQLAlchemy entities
  app/schemas.py             Pydantic input validation
  app/database.py            Engine and request-scoped sessions
  app/seed.py                Initial fictional meeting data
  app/main.py                Application lifecycle and CORS
  tests/                     Isolated API and parser tests
  requirements.lock.txt      Exact dependency versions
  pyproject.toml             Python lint and formatting rules
docs/                        Implementation plan and Word document
.github/workflows/ci.yml      Automated quality checks
compose.yaml                 Optional containers with persistent SQLite volume
```

## Architecture

The browser calls a separate FastAPI REST API through a typed HTTP client. Routes validate input using Pydantic, services normalize transcripts and create meeting contents, and SQLAlchemy persists records to SQLite. Sessions close after each request and roll back uncommitted transactions on failure. Meeting creation saves metadata, transcript, mock summary, and extracted task candidates together.

Transcript synchronization uses one current playback time. The active segment is the interval containing that time. Clicking transcript text or an outline chapter sets the same time used by the slider and placeholder timer. Playback scrolls the active segment into view.

## Database schema

| Table | Key fields | Relationship |
| --- | --- | --- |
| meetings | id, title, meeting_date, duration_seconds, created_at, updated_at | Parent record |
| participants | id, meeting_id, name | Many per meeting |
| transcript_segments | id, meeting_id, sequence, start_seconds, end_seconds, speaker, text | Ordered segments; unique meeting/sequence |
| summaries | id, meeting_id, overview, topics_json, chapters_json | One per meeting |
| action_items | id, meeting_id, text, assignee, is_complete | Many per meeting |
| seed_runs | name | Tracks one-time demo initialization |

Foreign keys are enabled on every SQLite connection. Deleting a meeting cascades to its owned records. Speaker names remain on transcript segments so editing the participant list does not rewrite what was said. Topics and chapters are stored as JSON text because they are read with the whole summary. Dates use ISO calendar strings for consistent filtering.

This initial assignment uses `create_all` for first-time schema creation. It does not migrate existing tables; add versioned migrations before changing a deployed schema. Back up the SQLite file before schema changes. Use one backend instance with a persistent disk; do not share SQLite across independent replicas.

## API overview

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/meetings | List with q, participant, date_from, date_to, sort |
| POST | /api/meetings | Create metadata and transcript contents |
| GET | /api/meetings/{id} | Retrieve full notebook |
| PATCH | /api/meetings/{id} | Update title, date, and participants |
| DELETE | /api/meetings/{id} | Cascade delete |
| POST | /api/meetings/{id}/action-items | Create task |
| PATCH | /api/action-items/{id} | Save task text, assignee, and completion |
| DELETE | /api/action-items/{id} | Delete task |

Create body: `title`, ISO `meeting_date`, `participants` array, and `transcript` text. Meeting metadata updates supply title, date, and participants together. Task updates supply text, optional assignee, and completion. Missing IDs return 404; invalid inputs return 422. OpenAPI provides exact contracts and examples of field constraints.

## Assumptions and limits

- One default user. Authentication, integrations, sharing, and team settings are labeled placeholders.
- No real speech-to-text, external AI, or audio playback. Summaries are explicitly labeled mock previews: new meetings use the first transcript lines, generic topics, and simple task keyword extraction. Seeded summaries are curated fictional content.
- Plain text uses `Speaker: text` per line with estimated timestamps. WebVTT accepts cue timestamps and multiline cue text; invalid or overlapping timing is rejected. JSON import is not included.
- Uploaded text is read in the browser and sent as JSON; no uploaded files are stored. Client file size is limited to 1 MB and API transcript text to 200,000 characters.
- No transcript/summary editor or global transcript search. Core creation, metadata CRUD, and action-item workflows are implemented.
- The demo is intended for fictional assignment data. It has no access controls and should not receive confidential meeting data on a public host.

## Quality checks

```sh
cd backend
source .venv/bin/activate
SEED_DATA=false python -m pytest -q
ruff check .
ruff format --check .
```

```sh
cd frontend
npm run lint
npm run format:check
npm run build
```

Tests use a temporary SQLite database and cover CRUD persistence across API sessions, cascade deletion, filters, input validation, and transcript normalization. The CI workflow runs backend tests/lint/format and frontend lint/format/build. TypeScript strict checking is part of the production build. Format frontend code with `npm run format` and Python with `ruff format .`.

## Environment and deployment

Frontend `.env.local` is loaded by Next.js. `NEXT_PUBLIC_API_URL` is embedded at build time, so configure the public HTTPS backend URL before building for deployment. Never put a private token in a `NEXT_PUBLIC_` variable.

Backend environment variables are read from the process. To load a local backend `.env`, start Uvicorn with `--env-file .env`. Examples are in `backend/.env.example`:

- `DATABASE_URL`: SQLite URL, such as `sqlite:////data/meetings.db` on a mounted disk.
- `CORS_ORIGINS`: comma-separated frontend origins, for example `https://your-app.example`.
- `SEED_DATA`: defaults to `true`; use `false` to disable automatic demo seeding.

For containers, run `docker compose up --build`. The named `meeting-data` volume persists SQLite across container replacement. Set `PUBLIC_API_URL` and `FRONTEND_ORIGIN` when deploying elsewhere; localhost URLs only work on your own machine. The browser must be able to reach the backend URL. Container builds are provided but require a Docker environment to verify.

For hosted delivery, deploy frontend/ to a Next.js-compatible host and backend/ to a Python/container host with a persistent disk mounted at `/data`. Backend command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Set CORS, verify `/health`, then exercise create/edit/delete after a backend restart. Use HTTPS on both services.

Source repository: https://github.com/KushalV-17/Fireflies.ai. A hosted URL still requires deployment through your hosting account and submission destination. No cloud deployment has been created by this local implementation.

## Product references

The notebook and meeting library were informed by Fireflies' public guides: [Meetings](https://guide.fireflies.ai/articles/4827382971-learn-about-fireflies-notebook) and [Notepad](https://guide.fireflies.ai/articles/6653885315-learn-about-the-fireflies-notepad). This is an original assignment implementation, not an official Fireflies product.

## Assignment verification

Local verification on 12 December 2026 covered library search with combined participant/date filters, transcript highlight navigation, transcript-to-player seeking, slider-to-transcript highlighting, play/pause, metadata editing, task creation/editing/completion, reload persistence, and delete confirmation. Eleven backend tests cover CRUD/cascades, sorting and combined filters, reopening the SQLite file, one-time seeding, and malformed imports. Frontend lint, TypeScript production build, and Python lint/format checks pass.

The `/meetings` route is the assignment workspace. The `/` marketing homepage was added on request and links into the workspace. Markdown export is an optional bonus. Summaries and action extraction are deterministic mocks, the media player is a simulated placeholder, and authentication/integrations/team features remain placeholders as permitted by the brief. The design is Fireflies-inspired; exact visual parity with the authenticated product has not been certified. The public source repository is published; a hosted working URL remains a submission task. Container configuration has not been executed in Docker.

### Accounts

Open /signup to create an account, then sign in at /signin. Each account has a private meeting library and a profile showing its name, email, and creation date. Passwords use salted scrypt hashes. Login uses a seven-day HttpOnly session cookie, and signing out revokes the session.

SQLite adds users, login sessions, and meeting ownership automatically at startup. Existing meetings are preserved as unassigned records and are excluded from account libraries. New accounts begin with an empty library. Existing sample records remain available in the database for development.

For HTTPS deployment set COOKIE_SECURE=true, configure CORS_ORIGINS to the exact frontend origin, and expose the frontend and API on the same site for cookie authentication. The local default uses localhost for both services. Sign-in and registration allow 15 attempts per minute per client address in each API process.

The assignment runs in demo mode by default (AUTH_MODE=demo). It assumes Aaditi Vithal is logged in, opens the workspace directly, and assigns unowned sample meetings to that demo user. Live bots, speech recognition, integrations, collaboration, and authentication are marked Coming Soon. The previously implemented account system can be enabled with AUTH_MODE=accounts.

### Optional AI summaries

Export OPENAI_API_KEY in the backend process environment and optionally OPENAI_SUMMARY_MODEL (defaults to gpt-4o-mini), then restart the API. Environment example files are templates and are not loaded automatically.

Open a meeting and click Generate AI summary. After confirmation, the saved transcript is sent to OpenAI. A valid response replaces the overview and topics and is labelled AI generated. Chapters and action items are preserved. Missing credentials, timeouts, and invalid responses leave the saved summary intact. New meetings continue to receive a local preview. Provider usage is billed to your API account.
