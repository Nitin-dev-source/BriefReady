# BriefReady

**BriefReady** is an evidence-first AI assistant that converts unclear client project requests into structured, actionable project briefs.

- **Hackathon:** Code of Duty – Round 2
- **Team:** CodeStrom (Solo Project)
- **Status:** Local full-stack application complete (not yet deployed)

## Problem Statement

Freelance developers, independent engineers, small digital agencies, and designers frequently receive vague, incomplete, or contradictory project requests over email or chat. Guessing what a client meant leads to scope creep, missed deadlines, and costly rework.

BriefReady helps turn raw client messages into clear, reviewable briefs **without inventing requirements or hiding unknowns**.

## How BriefReady Works

1. Paste the original client request into the workspace (preserved verbatim).
2. Click **Analyse Request** to send the request to the backend API (`POST /api/briefs/analyze`).
3. The backend validates the input with Zod, sends the request inside an untrusted-data boundary to the configured LLM provider, validates the returned JSON with Zod, and programmatically verifies every quoted phrase against the original client text.
4. Review the structured output:
   - **Confirmed** — explicitly stated requirements backed by an exact verbatim quote from the client request.
   - **Unclear** — ambiguous, vague, subjective, or tentative phrasing requiring clarification (with verbatim evidence when present).
   - **Missing** — important planning information not provided in the request (never given fabricated evidence).
   - **Contradictions** — conflicting statements surfaced side-by-side rather than silently resolved.
5. Edit any field in the **Project Brief** (8 structured sections; unknown values stay marked `"To be confirmed"`).
6. Track progress in the **Deliverables Checklist** (interactive checkboxes with completion bar).
7. Review **Prioritised Client Questions** grouped by High, Medium, and Low priority with rationale.
8. Copy the brief, checklist, or questions as formatted plain text.
9. Your workspace persists locally in the browser across refreshes via `localStorage` and can be cleared at any time.

## Key Features

- **Requirement Classification:** Separates Confirmed, Unclear, and Missing items with category filter tabs and summary counts.
- **Evidence-Based Verification:** Every non-missing requirement is checked against the original request verbatim. Any item marked `confirmed` without a verifiable quote is automatically downgraded to `unclear` with a transparent note.
- **Contradiction & Ambiguity Handling:** Flags subjective terms (e.g., `"ASAP"`, `"modern"`, `"fast"`) and surfaces conflicting client statements explicitly.
- **Editable Project Brief:** 8 editable fields with Edit / Cancel / Save Changes controls and `"To be confirmed"` defaults.
- **Deliverables Checklist:** Interactive checklist with completion counter and accessible progress bar.
- **Prioritised Client Questions:** Follow-up questions ordered High → Medium → Low with context explaining why each matters.
- **Copy to Clipboard:** Plain-text copy helpers for Brief, Checklist, and Questions with success/error feedback.
- **Local Workspace Persistence:** Saves and restores request text, analysis results, contradictions, edited brief, checklist state, questions, and illustrative mode flag under `briefready_workspace_v1`.
- **Illustrative Example Mode:** Optional preview dataset explicitly labeled `"Illustrative Example – Not AI Generated"`.
- **Security & Reliability:** Untrusted-input prompt boundary, server-side API key isolation, Zod v4 validation, safe error handling (`503`/`429`/`504`/`502`), and per-IP rate limiting on the analysis endpoint.

## Technology Stack

- **Frontend:** React.js 19, Vite 6, JavaScript (ES modules), CSS
- **Backend:** Node.js 24, Express.js 4, JavaScript (ES modules)
- **Validation:** Zod v4 (`^4.6.7`)
- **AI Integration:** Isolated provider-agnostic REST client in `backend/src/services/aiService.js` supporting Google Gemini (`gemini`) and OpenAI / OpenAI-compatible APIs (`openai`)
- **Testing:** Node.js built-in `node:test` and `node:assert/strict` (zero extra test dependencies)
- **Version Control:** Git

## Project Structure

```text
BriefReady project/
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable UI components
│   │   │   ├── AppHeader.jsx
│   │   │   ├── WorkspaceHeader.jsx
│   │   │   ├── RequestInput.jsx
│   │   │   ├── CharacterCounter.jsx
│   │   │   ├── AnalysisResults.jsx
│   │   │   ├── RequirementCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── EvidencePanel.jsx
│   │   │   ├── ProjectBriefEditor.jsx
│   │   │   ├── DeliverablesChecklist.jsx
│   │   │   ├── ClientQuestions.jsx
│   │   │   ├── CopyButton.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   └── LoadingState.jsx
│   │   ├── data/
│   │   │   └── illustrativeExample.js
│   │   ├── pages/
│   │   │   └── WorkspacePage.jsx
│   │   ├── services/
│   │   │   └── api.js             # Backend API client
│   │   ├── styles/
│   │   │   └── global.css         # Design system & responsive CSS
│   │   ├── utils/
│   │   │   ├── formatters.js      # Brief fields & clipboard formatters
│   │   │   └── storage.js         # Safe localStorage persistence
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/
│   │   ├── formatters.test.js
│   │   └── storage.test.js
│   ├── index.html
│   ├── vite.config.js             # Vite dev server & /api proxy
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js             # Environment loader
│   │   ├── controllers/
│   │   │   ├── briefController.js
│   │   │   └── healthController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js    # Safe 404/error JSON handler
│   │   │   └── rateLimiter.js     # Lightweight per-IP rate limiter
│   │   ├── routes/
│   │   │   ├── briefRoutes.js     # POST /api/briefs/analyze
│   │   │   ├── healthRoutes.js    # GET /api/health
│   │   │   └── index.js
│   │   ├── services/
│   │   │   └── aiService.js       # Isolated AI provider service
│   │   ├── validation/
│   │   │   └── briefSchema.js     # Zod schemas & evidence verifier
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── aiService.test.js
│   │   ├── api.test.js
│   │   ├── briefSchema.test.js
│   │   └── rateLimiter.test.js
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── .gitignore
└── README.md
```

## Installation & Local Setup

### Prerequisites

- Node.js 20+ (verified with `v24.15.0`)
- npm 10+

### 1. Backend Setup

```bash
cd backend
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
npm install
```

Configure your environment variables in `backend/.env` (see below), then start the backend:

```bash
npm start
```

> **Note for OneDrive users:** Because this project sits inside a OneDrive-synced folder, running `npm run dev` (`node --watch src/server.js`) previously caused mid-request server restarts (`ECONNRESET`). Use **`npm start`** (`node src/server.js`) for reliable testing and live demonstrations.

The backend runs on `http://localhost:5000` by default.
Health check: `GET http://localhost:5000/api/health`

### 2. Frontend Setup

In a second terminal:

```bash
cd frontend
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

## Environment Variable Configuration

All credentials live strictly in **`backend/.env`** (ignored by Git). Never store API keys in `frontend/.env` or frontend code.

| Variable | Description | Example / Default |
| --- | --- | --- |
| `PORT` | Backend HTTP port | `5000` |
| `NODE_ENV` | Runtime mode (`development` / `production`) | `development` |
| `CLIENT_ORIGIN` | Allowed frontend origin for CORS (set to your deployed frontend URL in production) | `http://localhost:5173` |
| `AI_PROVIDER` | AI provider to use (`gemini` or `openai`) | `gemini` |
| `AI_API_KEY` | Your provider API key (server-side only; never commit) | *(leave blank in `.env.example`)* |
| `AI_MODEL` | Optional model override | `gemini-3.8-flash` / `gpt-4o-mini` |
| `AI_TIMEOUT_MS` | Backend AI request timeout in milliseconds | `30000` (recommended: `60000`) |

Optional variable:
- `AI_BASE_URL` — Custom base URL for OpenAI-compatible providers.

In `frontend/.env`:
- `VITE_API_BASE_URL` — Optional backend origin for non-proxied production deployments (leave blank during local Vite development so the `/api` proxy is used).

## Running Tests & Production Build

### Backend Tests (`backend/`)

```bash
npm test
```

Runs offline automated tests covering input validation, evidence verification, AI provider error handling (`503`, `429`, `400`, network `TypeError`, `AbortError` timeout, malformed JSON, Zod failure, missing key), rate limiting, and Express API behavior. No live AI requests are made during tests.

### Frontend Tests (`frontend/`)

```bash
npm test
```

Runs offline tests for `localStorage` persistence and plain-text copy formatters.

### Frontend Production Build (`frontend/`)

```bash
npm run build
```

Outputs the production bundle to `frontend/dist/`. You can preview it locally with `npm run preview`.

## Current Limitations & Known Risks

- **Upstream AI availability:** During testing, Google Gemini returned temporary `HTTP 503 service_unavailable` responses due to high demand on both `gemini-3.5-flash-lite` and `gemini-3.8-flash`. BriefReady surfaces a clear user-friendly `503` message instead of fabricating results.
- **Not yet deployed:** The application currently runs locally only; a public hosting URL and public Git repository must be configured before final submission.
- **Browser-local persistence only:** `localStorage` is unencrypted, scoped to a single browser/device, and does not sync across devices.
- **In-memory rate limiting:** The lightweight per-IP rate limiter protects the analysis endpoint in a single Node process (a shared store such as Redis would be needed for multi-instance production scaling).
- **OneDrive file-watcher conflict:** Use `npm start` instead of `npm run dev` on Windows machines syncing the repo via OneDrive.
- **Browser visual testing:** Manual verification in a browser across desktop, tablet, and mobile viewports is recommended alongside the offline test suite.
