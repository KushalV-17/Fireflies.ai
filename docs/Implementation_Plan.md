# Fireflies Clone — Implementation Plan

## 1. Goal and scope

Build a polished, Fireflies-inspired meeting workspace that demonstrates the complete post-meeting workflow: browse seeded meetings, inspect and search a timestamped transcript, review summary and action items, and manage meeting data with persistent CRUD operations.

The assignment explicitly excludes real-time call joining and real speech-to-text. Seeded or uploaded transcript text is sufficient; summaries may be mocked or generated from transcript text. Authentication, integrations, and team collaboration can be labeled as coming soon.

## 2. Starting point and key decision

The current workspace contains a small Node.js assessment request-flow script (`src/index.js`, `src/processData.js`) and does not yet contain the requested Next.js frontend or Python backend. Preserve that utility and add the product in the required deliverable layout:

```text
frontend/   Next.js + TypeScript application
backend/    FastAPI application, SQLAlchemy models, SQLite database, seed data
```

Use FastAPI with SQLAlchemy and SQLite for the backend. Keep API and database logic in the backend and use typed fetch helpers in the frontend. This satisfies the assignment stack while keeping the implementation easy to explain.

## 3. Product experience

### Main workspace

- Persistent left navigation with logo, meetings/library entry, search, settings placeholder, and user profile placeholder.
- Meetings library with title, date, duration, participants, and recency ordering.
- Search across title and participants, plus date and participant filters.
- Clear empty, loading, and error states; create-meeting action and toast feedback.

### Meeting detail

- Meeting heading and editable metadata.
- Audio/video placeholder with a functional seek bar and elapsed time.
- Transcript panel with speaker, timestamp, and utterance for each segment.
- Clicking a segment seeks the placeholder player; moving the player highlights the active segment.
- Transcript search highlights matches and provides previous/next navigation.
- Summary panel with overview, key topics/chapters, and editable action items with completion state.

### Create and manage

- Create a meeting by entering metadata and pasting transcript text; optionally accept `.txt`, `.vtt`, or `.json` when time permits.
- Parse imported transcript formats into normalized timestamped segments. Pasted plain text can be split into simple seeded-style segments with a default speaker and generated timestamps.
- Edit title and participants, delete a meeting with a confirmation dialog, and add/edit/complete action items.
- Persist every change through the API and show success or failure toasts.

## 4. Architecture

```text
Next.js pages/components
        │ typed HTTP client
        ▼
FastAPI routers ── service/validation layer
        │
        ▼
SQLAlchemy models ── SQLite
```

Keep UI components focused: `MeetingList`, `MeetingFilters`, `MeetingHeader`, `MediaPlayer`, `TranscriptPanel`, `SummaryPanel`, `ActionItems`, and shared modal/toast components. Keep API routes organized by meetings, transcripts, and action items. Seed the database on first startup (or through an explicit seed command) so the workspace is populated immediately.

## 5. Initial data model

- **Meeting**: `id`, `title`, `meeting_date`, `duration_seconds`, `created_at`, `updated_at`.
- **Participant**: `id`, `meeting_id`, `name`, optional `email`; many participants belong to one meeting.
- **TranscriptSegment**: `id`, `meeting_id`, `sequence`, `start_seconds`, `end_seconds`, `speaker`, `text`; ordered by sequence and indexed by meeting/time.
- **MeetingSummary**: `id`, `meeting_id` (unique), `overview`, `topics_json`, `chapters_json`, `updated_at`.
- **ActionItem**: `id`, `meeting_id`, `text`, optional `assignee`, optional `due_date`, `is_complete`, `created_at`, `updated_at`.

Use foreign keys with cascading deletes for meeting-owned records. Store topics and chapters as JSON text initially, or normalized child tables if filtering across them becomes a requirement. Keep transcript segments and action items relational because they need ordering and individual CRUD updates.

## 6. API outline

- `GET /api/meetings?q=&participant=&from=&to=&sort=recent` — list/filter meetings.
- `POST /api/meetings` — create meeting and initial metadata.
- `GET /api/meetings/{id}` — detail with participants and summary.
- `PATCH /api/meetings/{id}` — edit title/participants.
- `DELETE /api/meetings/{id}` — delete meeting and owned records.
- `GET /api/meetings/{id}/transcript?q=` — retrieve transcript segments; transcript search may be performed client-side for seeded data.
- `PUT /api/meetings/{id}/transcript` — replace/import normalized segments.
- `POST /api/meetings/{id}/action-items` — add an action item.
- `PATCH /api/action-items/{id}` — edit text/assignee/due date/completion.
- `DELETE /api/action-items/{id}` — remove an action item.
- `GET` and `PUT /api/meetings/{id}/summary` — read/update seeded or generated summary.

Use Pydantic request/response schemas, consistent 404/422 errors, and a `/health` endpoint. Add CORS configuration for the local frontend origin.

## 7. Delivery phases (about 24 hours)

| Phase | Estimate | Work and completion evidence |
|---|---:|---|
| 1. Visual/product reference and setup | 2 h | Inspect Fireflies UI patterns; scaffold `frontend/` and `backend/`; define shared theme, routes, and local run instructions. |
| 2. Schema, API, and seed data | 4 h | Create models/migrations or table initialization, validation schemas, CRUD routes, and several complete seeded meetings. API can be exercised independently. |
| 3. Workspace and meeting library | 4 h | Implement navigation, responsive library, recency sort, search, participant/date filters, loading/empty/error states. |
| 4. Meeting detail and transcript interaction | 5 h | Implement player placeholder, timestamp seek/highlighting, transcript search highlighting, summary/topics/chapters panels. |
| 5. CRUD and persistence | 4 h | Create/import meeting flow, metadata editing, deletion, action-item lifecycle, API-backed state, notifications. |
| 6. Visual polish and responsive behavior | 2 h | Tune spacing, typography, color, panel behavior, modal and toast states, keyboard/focus behavior. |
| 7. Documentation and deployment | 3 h | Complete README, setup/schema/API overview, configure deployment, seed demo data, verify deployed link and repository contents. |

## 8. Build order and checkpoints

1. Establish the design tokens and page shell before detailed screens.
2. Implement database models and seed data; settle response shapes before wiring UI.
3. Build the library against real API data, including filters and sort.
4. Build transcript/detail panels around normalized `start_seconds` and `end_seconds` values.
5. Add mutation flows and ensure each successful edit survives refresh.
6. Polish the visual system, then document and deploy.

At each checkpoint, manually verify the corresponding workflow in the browser and inspect API/database state. Do not spend the schedule on transcription models, OAuth, integrations, or collaboration features.

## 9. Acceptance checklist

- The app opens with several seeded meetings and their transcripts, summaries, and action items.
- Library search, participant/date filtering, and newest-first sorting work together.
- A meeting detail shows speakers and timestamps; clicking a transcript segment seeks the player, and player movement updates the active segment.
- Transcript search highlights results and allows navigating between matches.
- Summary, topics/chapters, and action items are visible and usable.
- Create, edit, delete, transcript import/paste, and action-item changes persist after reload.
- API errors, empty results, delete confirmation, and mutation toasts have clear UI states.
- README explains setup, stack, architecture, schema, API, assumptions, and deployment.
- Public source repository and working hosted demo are available for submission.

## 10. Main risks and mitigations

- **Scope exceeds 24 hours:** prioritize all must-have flows and keep bonuses out of the critical path.
- **Player/transcript synchronization feels artificial without audio:** use a clearly labeled placeholder player with deterministic seek and active-segment behavior.
- **Transcript formats vary:** normalize all imports into one segment schema; handle malformed input with actionable validation errors.
- **Visual resemblance is weak:** establish shared layout, typography, spacing, and panel treatment early, then compare each screen against the referenced product during polish.
- **Local SQLite deployment persistence differs by host:** select a host with a persistent disk or document seed-on-start behavior and the persistence constraint in deployment notes.

## 11. Assumptions

- One default local user is sufficient; authentication is out of scope.
- Seeded summaries and action items are acceptable; live LLM generation is optional.
- A placeholder media player satisfies the assignment if seeking and transcript synchronization work.
- SQLite is the source of truth for local/demo data; deployment must preserve its file or reseed predictably.
- The existing OA request-flow utility is unrelated to the clone and should remain separate from the new `frontend/` and `backend/` deliverables.
