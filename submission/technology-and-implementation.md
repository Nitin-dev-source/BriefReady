# BriefReady — Technology & Implementation Details

- **Hackathon:** Code of Duty – Round 2
- **Team:** CodeStrom (Solo Project)
- **Participant:** Nitin Saini

---

## 1. Verified Technology Stack

| Layer | Technology / Package | Version (`package.json`) | Purpose |
| --- | --- | --- | --- |
| Frontend framework | React (`react`, `react-dom`) | `^19.0.0` | Component-based SPA workspace |
| Build tool & dev server | Vite (`vite`, `@vitejs/plugin-react`) | `^6.2.0` (`v6.4.6` resolved) | Fast bundling & `/api` dev proxy |
| Frontend language & styling | JavaScript (ES modules), CSS | — | Maintainable, zero-framework-bloat SaaS UI |
| Backend runtime | Node.js | `v24.15.0` (verified) | Native `fetch`, `AbortController`, `--test` |
| Backend framework | Express (`express`) | `^4.21.2` | REST API routing & middleware |
| Validation | Zod (`zod`) | `^4.6.7` | Strict runtime input & AI output validation |
| Configuration & CORS | `dotenv`, `cors` | `^16.4.7`, `^2.8.5` | Server-side env loading & origin control |
| AI integration | REST client via native `fetch` | — | Isolated Gemini (`/v1beta/interactions`) & OpenAI-compatible (`/chat/completions`) calls |
| Client persistence | Browser `localStorage` | Web API | Versioned local workspace restore (`briefready_workspace_v1`) |
| Automated testing | `node:test` + `node:assert/strict` | Built into Node 24 | Zero-dependency offline unit & API tests |

---

## 2. System Architecture

```text
User Browser (React + Vite, port 5173)
  │  • Preserves original client request verbatim
  │  • Persists workspace locally (localStorage: briefready_workspace_v1)
  │  • Never holds API keys or provider credentials
  │
  ▼  POST /api/briefs/analyze  (proxied via Vite in dev, VITE_API_BASE_URL in prod)
Express Backend (Node.js, port 5000)
  ├── x-powered-by disabled, CORS restricted to CLIENT_ORIGIN, 100kb JSON limit
  ├── rateLimiter.js       → 20 req / 15 min per IP (429 + Retry-After)
  ├── briefController.js   → Zod input validation (20–10,000 chars)
  ├── aiService.js         → Isolated provider call (<client_request> boundary, timeout)
  │    ├── Gemini REST API (/v1beta/interactions)
  │    └── OpenAI-compatible REST API (/chat/completions)
  ├── briefSchema.js       → Zod v4 output schema + verifyEvidenceAgainstSource()
  └── errorHandler.js      → Safe JSON errors (no stack traces, no secrets)
```

---

## 3. Request-Processing Workflow

1. **Input validation (frontend + backend):** `RequestInput` checks for non-empty input and `≥20` characters. The backend re-validates with `analyzeRequestSchema` (`20–10,000` chars, string type) while keeping original wording verbatim.
2. **Rate limiting:** `rateLimiter.js` enforces `20` analysis requests per `15` minutes per IP on `POST /api/briefs/analyze` (leaving `GET /api/health` unthrottled).
3. **Untrusted-input isolation:** `aiService.js` wraps client text inside `<client_request>...</client_request>` with system instructions explicitly treating pasted text as untrusted data, not instructions.
4. **Structured LLM response:** Calls the configured provider (`gemini` or `openai`) with an `AbortController` timeout (`AI_TIMEOUT_MS`, default `30000` ms; recommended `60000` ms).
5. **Safe JSON parsing & Zod v4 validation:** Strips optional code fences, parses JSON safely, and validates against `aiAnalysisOutputSchema`. Invalid responses are rejected with `HTTP 502` before reaching the frontend.
6. **Programmatic evidence verification:** `verifyEvidenceAgainstSource()` checks every `confirmed` and `unclear` quote against a whitespace-normalized copy of the original client request.
   - Verbatim match → kept as evidence.
   - No match on a `confirmed` item → **automatically downgraded to `unclear`**, `evidence` set to `null`, with an explanatory note.
   - `missing` items → `evidence` always stripped to `null`.
   - Blank brief fields → normalized to `"To be confirmed"`.
   - Deliverables → initialized with `completed: false`.
7. **Client hydration & local persistence:** `WorkspacePage.jsx` displays the verified results and saves the workspace to `localStorage` (`briefready_workspace_v1`).

---

## 4. Security & Privacy Measures

- **Server-side key isolation:** `AI_API_KEY` is read exclusively in `backend/src/config/env.js` and transmitted only in outbound provider headers. Zero references exist in `frontend/`.
- **Git hygiene:** Root, backend, and frontend `.gitignore` files exclude `.env`, `node_modules/`, and `dist/`.
- **Safe public errors:** `errorHandler.js` returns `{ error: message }` only — no stack traces, auth headers, or API keys.
- **Honest upstream error mapping:** `503`/`429` return temporary high-demand messages with matching HTTP codes; `fetch` `TypeError` returns `503`; `AbortError` returns `504`; malformed/invalid AI JSON returns `502`.
- **Storage caveat:** `localStorage` is browser-local and unencrypted; it is never used to store API keys or secrets.

---

## 5. Latest Verification Results (Offline)

- **Backend tests (`cd backend && npm test`):** `27 passed, 0 failed` (`5` suites, `1.99s`)
- **Frontend tests (`cd frontend && npm test`):** `9 passed, 0 failed` (`2` suites, `271ms`)
- **Frontend production build (`cd frontend && npm run build`):** Succeeded in `2.41s` (`48` modules)
- **Live Gemini API:** Not yet verified end-to-end due to upstream `HTTP 503 service_unavailable` responses on Google's side during testing.
