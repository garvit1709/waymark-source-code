# Waymark — AI-Powered Personalized Learning Path Recommender

Waymark turns a free-text learning goal into a structured, prerequisite-aware
learning roadmap, explains every recommendation, and adapts the path as the
learner completes steps or asks to skip one.

## What's inside

| Requirement | Where it lives |
|---|---|
| Conversational interface | `src/App.jsx` → `IntakeStage` |
| Learner profiling engine | `askClaude()` extraction call in `App.jsx`, backed by `server/index.js` |
| Recommendation engine | Path-generation prompt in `App.jsx`, grounded against `CATALOG` (40 courses across 5 tracks) |
| Learning path generator (prerequisites + milestones) | `RoadmapStage`, catalog `prereq` fields |
| AI assistant that explains recommendations | Floating chat panel + `sendAssistantMessage()` |
| Progress dashboard | `DashboardStage` (progress bar, milestone checklist, skill radar chart, next action) |

## Architecture

```
Browser (React + Vite)
   │  fetch("/api/complete", { system, user })
   ▼
Express server (server/index.js)
   │  holds ANTHROPIC_API_KEY, never sent to the browser
   ▼
Anthropic Messages API (claude-sonnet-4-6)
```

The server is a thin proxy: it exists only so the Anthropic API key stays
server-side. All product logic (the course catalog, prerequisite graph,
prompt templates, JSON validation, and rule-based fallbacks) lives in the
React app.

**Grounding, not hallucination:** the model is only ever allowed to pick
course IDs that exist in `CATALOG`. Every generated path is validated
client-side (`courseById[s.courseId]` must exist) before being shown; if
validation fails, or the network/API call fails for any reason, the app
falls back to a deterministic topological-sort path builder
(`heuristicPath`) so the demo never breaks.

## Local setup & execution instructions

### Prerequisites
- Node.js 18 or later ([nodejs.org](https://nodejs.org))
- An Anthropic API key from [console.anthropic.com](https://console.anthropic.com/settings/keys)
  (optional — the app runs in fallback mode without one, see below)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure your API key
```bash
cp .env.example .env
```
Open `.env` and paste your key:
```
ANTHROPIC_API_KEY=sk-ant-...
```
If you skip this step, the backend will return an error for AI calls and
the frontend automatically falls back to the built-in heuristic engine —
useful for a quick demo without a key, but recommendations will be
rule-based rather than model-generated.

### 3. Run in development
```bash
npm run dev
```
This starts the Express API on `http://localhost:3001` and the Vite dev
server on `http://localhost:5173` (with `/api` proxied to the backend).
Open **http://localhost:5173**.

### 4. Run in production mode
```bash
npm run build
npm start
```
This builds the static frontend into `dist/` and serves it directly from
the Express server on `http://localhost:3001` (single process, single port).

### Troubleshooting
| Symptom | Fix |
|---|---|
| "ANTHROPIC_API_KEY is not set" | Confirm `.env` exists and the server was restarted after editing it |
| Blank page on `localhost:5173` | Make sure both `dev:server` and `dev:client` are running — use `npm run dev`, not `vite` alone |
| CORS error in console | You're likely calling `localhost:3001` directly from the browser during dev; always use the `5173` URL so the Vite proxy applies |
| Path generation always uses fallback text | Check the Network tab for the `/api/complete` response — a 500 usually means the API key or model name is wrong |

## Project structure
```
.
├── index.html
├── vite.config.js
├── package.json
├── .env.example
├── server/
│   └── index.js        # Express proxy to the Anthropic API
└── src/
    ├── main.jsx
    ├── index.css
    └── App.jsx          # Catalog, prompts, all three stages, dashboard
```

## Known limitations (prototype scope)
- State (profile, path, progress) is in-memory only and resets on page
  refresh — there is no user account or database layer yet.
- The course catalog is a curated static list for demo purposes, not a
  live integration with a real course marketplace.
- Single-learner session; no auth or multi-user support.
