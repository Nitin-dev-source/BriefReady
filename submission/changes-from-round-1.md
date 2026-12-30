# BriefReady — Changes from Original Round 1 Plan

- **Hackathon:** Code of Duty – Round 2
- **Team:** CodeStrom (Solo Project)
- **Participant:** Nitin Saini

---

## Round 1 vs Round 2 Comparison

| Area | Round 1 Proposal | Actual Round 2 Implementation | Status | Reason for Change / Notes |
| --- | --- | --- | --- | --- |
| **Frontend UI** | React frontend | React 19 + Vite 6 + plain CSS SaaS design system (navy `#172B4D`, teal `#0D9488`, `#F7F9FC`) with 14 modular components | Built (manual browser check pending) | Kept styling in clean CSS with zero UI-library bloat for solo maintainability. |
| **Backend API** | Node.js + Express backend | Express 4 ES-module API with layered routes, controllers, middleware, services, and config | Verified offline | Added `x-powered-by` disable, `100kb` JSON limit, safe error handler, and `/api/health`. |
| **AI Integration** | Generic LLM API | Provider-agnostic REST client supporting **Gemini** (`v1beta/interactions`) and **OpenAI-compatible** (`/chat/completions`) via native `fetch` | Implemented (live Gemini `503` blocked) | Avoided extra SDK dependencies. Configured model progression during availability checks: `gemini-2.5-flash` → `gemini-3.5-flash-lite` → `gemini-3.8-flash`. |
| **Validation** | Zod / JSON Schema validation | **Zod v4 (`^4.6.7`)** input + output validation plus JSON Schema passed to Gemini | Verified offline | Upgraded from Zod v3 to `^4.6.7` immediately after `npm audit` flagged high-severity `GHSA-mrhx-c7xc-m3w5` (`<4.6.6`). Resolved to `0` vulnerabilities. |
| **Evidence Mapping** | Show original source phrases | Strict programmatic verifier (`verifyEvidenceAgainstSource`) that downgrades unverified `confirmed` claims to `unclear` | Verified offline | Stronger than prompt-only instructions — enforces the evidence-first rule in code. |
| **Requirement Classification** | Confirmed / Unclear / Missing | 3-category cards, filter tabs, summary counts, and dedicated Contradictions banner | Verified offline (data/logic) | Added filter tabs and summary strip for fast judge/freelancer scanning. |
| **Editable Outputs** | Editable brief, checklist, questions | 8-field editable Project Brief (`"To be confirmed"` default), interactive checklist with progress bar, priority-grouped questions, plain-text copy buttons | Implemented; formatters verified | Also fixed read-only `<label htmlFor>` HTML semantics in `ProjectBriefEditor.jsx`. |
| **Workspace Persistence** | Not specified in Round 1 | Versioned `localStorage` persistence (`briefready_workspace_v1`) with validation, sanitization, and quota-error handling | Verified offline | Prevents losing edited briefs and checked deliverables on browser refresh without adding a database. |
| **Illustrative Preview** | Not specified in Round 1 | Optional preview dataset explicitly labeled `"Illustrative Example – Not AI Generated"` | Verified (`6/6` quotes exact) | Lets reviewers explore the full workflow honestly when the external AI API is unavailable. |
| **Security & Reliability** | Untrusted input + server-side keys | Added per-IP rate limiter (`20` req / `15` min) on `/api/briefs/analyze`, consistent `503`/`429`/`504` error handling, and `AI_TIMEOUT_MS=60000` | Verified offline | Protects API quota and surfaces clear, honest errors instead of raw crashes or stack traces. |
| **Automated Testing** | Not specified in Round 1 | `node:test` suites (`27` backend + `9` frontend = `36` passing offline tests) | Verified | Added zero-dependency regression protection for validation, evidence rules, errors, rate limits, storage, and formatters. |
| **Deployment & GitHub** | Not specified in Round 1 baseline | Git initialized (`55` files ready); **not yet committed, pushed, or deployed** | Pending | GitHub publication and Vercel/Render deployment await explicit approval. |

---

## Key Operational Change Discovered During Testing

- **OneDrive + `node --watch`:** Running `npm run dev` in `backend/` inside a OneDrive-synced folder triggered mid-request restarts (`ECONNRESET`). Documented **`npm start`** (`node src/server.js`) as the reliable command for local testing and demonstrations.
- **No fabricated AI results:** Because Google Gemini returned temporary `HTTP 503 service_unavailable` responses during live testing, BriefReady intentionally shows an honest `503` message rather than falling back silently to fake data.
