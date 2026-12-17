# LaunchLab

> **Test Ideas Like a Founder Before You Build.**

LaunchLab (`v1.1.0`) is a full-stack AI startup validation platform and innovator workspace built for students, hackathon builders, and first-time founders. It turns raw startup concepts into structured 5-pillar viability diagnostics, a 9-block Lean Canvas, customer-discovery interview questions, and a 14-day zero-budget MVP validation checklist—while tracking iterative versions, providing an embedded AI Startup Mentor, and enabling peer feedback in an opt-in Community Showcase.

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Seeding Demo Data](#seeding-demo-data)
- [REST API Reference](#rest-api-reference)
- [Database Schema](#database-schema)
- [Testing & Verification](#testing--verification)
- [Deployment](#deployment)

---

## Key Features

### Dual-Mode Analysis Engine
- **AI Mode (OpenRouter):** Sends structured prompts to OpenRouter (default model: `google/gemini-2.5-flash`) to generate tailored viability scores, diagnostics, Lean Canvases, personas, interview questions, and validation checklists.
- **Deterministic Dataset Fallback:** Automatically activates when `OPENROUTER_API_KEY` is unset, unreachable, returns an error, or produces invalid JSON. Benchmarks ideas against 923 historical startups in `backend/dataset.csv` using category matching, acquisition rates, median funding, pitch heuristics, and comparable startup examples.

### 5-Pillar Readiness & Viability Scoring
- **Overall Viability Score (`0–100`)** mapped to three tiers:
  - `75 – 100`: **Promising**
  - `50 – 74`: **Needs refinement**
  - `0 – 49`: **Underdeveloped**
- **5 Readiness Pillars (`0–100` each):** Problem Clarity, Market Potential, Differentiation, Execution Feasibility, and Monetization.
- **Diagnostics:** Market Size Estimate (TAM), Competition Level (`Low` / `Medium` / `High`), 3 Strengths, 3 Risks, and 3 Actionable Suggestions.

### Complete Startup Validation Kit
- **Target Persona** and **Week-1 Low-Budget MVP** recommendation
- **Instant 9-Block Lean Canvas:** Problem, Solution, Unique Value Proposition, Unfair Advantage, Customer Segments, Channels, Key Metrics, Revenue Streams, and Cost Structure
- **5 Customer-Discovery Interview Questions** tailored to the pitch
- **Interactive 14-Day Validation Checklist**
- **Comparable Startups** (category, funding raised, status) in dataset fallback mode
- **Export & Sharing:** Copy full report as Markdown or Print / Save as PDF

### Flexible Idea Framing (`/analyze`)
- **Quick Pitch Mode:** Freeform startup description with optional project name, industry (17 supported sectors), target audience, and country.
- **Guided Builder Mode:** Four structured prompts (*Problem*, *Solution*, *Differentiation*, *Revenue Model*) composed automatically into a pitch.
- **Built-in Examples:** *AI Invoice Copilot* (FinTech), *Cold-Chain Sensor SaaS* (AgriTech), and *Carbon Audit Automation* (ClimateTech).
- Save directly to your private Workspace or run a stateless one-off analysis.

### Versioned Innovator Workspace (`/dashboard` & `/ideas/[id]`)
- Private workspace showing summary metrics (*Saved Ideas*, *Average Score*, *Top Score*).
- **Iterative Re-Analysis:** Refine pitch or market context to create sequential versions (`v1`, `v2`, `v3`, ...) and inspect score deltas (`+pts`).
- **Accelerator Milestone Tracker:**
  1. **Idea Framed** (`1+` version)
  2. **Pitch Iterated** (`2+` versions)
  3. **Mentor Reviewed** (`1+` mentor message)
  4. **Showcase Ready** (published to Community)

### Context-Aware AI Startup Mentor (`/ideas/[id]`)
- Embedded conversational mentor grounded in the idea's title, pitch, industry, audience, latest score/verdict, risks, and suggestions (retains the last 8 messages of history in AI mode).
- Includes starter prompts and a keyword-guided offline fallback when OpenRouter is unavailable.

### Community Showcase (`/community` & `/community/[id]`)
- Ideas are private by default and appear publicly only when the owner toggles **Publish to Community**.
- Filter by industry, sort by **Newest** (`recent`) or **Top Upvoted** (`top`), toggle upvotes, and post categorized peer feedback (`General`, `Strength`, `Risk`, `Suggestion`).

### Methodology, Glossary & Themes (`/how-it-works`)
- Explains score tiers, the 5-pillar rubric, and dataset benchmarking, paired with a searchable **Founder Glossary** (TAM, Concierge MVP, Lean Canvas, CAC, LTV, Defensibility/Moat, Customer Discovery, Beachhead Market).
- **Theme Switcher:** Toggle between *Midnight Studio* (Dark) and *Clean Studio* (Light), persisted in `localStorage`.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Python 3.10+, FastAPI, Uvicorn, SQLAlchemy 2.0, Pydantic v2 (`pydantic-settings`), PyJWT, `bcrypt`, `httpx`, `psycopg2-binary` |
| **Database** | SQLite (default local) or PostgreSQL (production) |
| **Frontend** | Next.js 14 (Pages Router), React 18, TypeScript, Tailwind CSS, PostCSS, Google Fonts (`Plus Jakarta Sans`, `JetBrains Mono`) |
| **AI Provider** | OpenRouter Chat Completions API (with local CSV dataset fallback) |

---

## Project Structure

```text
.
├── start.ps1                         # PowerShell script to install & start local servers
├── README.md                         # Project documentation
├── backend/
│   ├── main.py                       # FastAPI app, CORS, lifespan, /api/health, /analyze
│   ├── config.py                     # Pydantic Settings loaded from backend/.env
│   ├── database.py                   # SQLAlchemy engine, SessionLocal, init_db()
│   ├── models.py                     # ORM models (User, Idea, AnalysisVersion, etc.)
│   ├── schemas.py                    # Pydantic request & response schemas
│   ├── auth.py                       # bcrypt hashing, JWT tokens, auth dependencies
│   ├── analyzer.py                   # OpenRouter AI analyzer, mentor chat & fallbacks
│   ├── fallback_analyzer.py          # Deterministic benchmark using dataset.csv
│   ├── dataset.csv                   # 923 historical startups dataset
│   ├── seed.py                       # Idempotent demo users, ideas & feedback seeder
│   ├── test_api.py                   # FastAPI TestClient integration tests
│   ├── requirements.txt              # Python dependencies
│   ├── .env.example                  # Sample backend environment variables
│   ├── railway.json                  # Railway deployment config (Nixpacks + Uvicorn)
│   ├── vercel.json                   # Vercel rewrite routing to /api/index
│   ├── api/
│   │   └── index.py                  # Vercel serverless FastAPI entrypoint
│   └── routers/
│       ├── auth_router.py            # /auth/register, /auth/login, /auth/me
│       ├── ideas_router.py           # /ideas CRUD, /reanalyze, /visibility, /chat
│       └── community_router.py       # /community/ideas, /upvote, /feedback
└── frontend/
    ├── package.json                  # Next.js scripts & dependencies
    ├── next.config.js                # Next.js configuration
    ├── tailwind.config.js            # Tailwind CSS configuration
    ├── postcss.config.js             # PostCSS configuration
    ├── tsconfig.json                 # TypeScript configuration
    ├── .env.example                  # Sample frontend environment variable
    ├── vercel.json                   # Vercel frontend config & API URL build env
    ├── public/
    │   └── favicon.svg               # LaunchLab SVG icon
    ├── styles/
    │   └── globals.css               # Global styles & dark/light theme rules
    ├── lib/
    │   ├── api.ts                    # fetch wrapper, JWT storage, network error helper
    │   ├── auth.tsx                  # AuthProvider & useAuth hook
    │   ├── theme.tsx                 # ThemeProvider & useTheme hook
    │   └── types.ts                  # TypeScript interfaces, industries, examples
    ├── components/
    │   ├── Navbar.tsx                # Top navigation, mobile drawer, theme & auth UI
    │   ├── Footer.tsx                # Site footer & navigation links
    │   ├── AnalysisView.tsx          # Score gauge, 5-pillar bars, Lean Canvas, kit
    │   └── MilestoneTracker.tsx      # 4-step Accelerator Milestone Journey tracker
    └── pages/
        ├── _app.tsx                  # App wrapper (ThemeProvider, AuthProvider, fonts)
        ├── index.tsx                 # Landing page with preview tabs & FAQs
        ├── how-it-works.tsx          # Scoring tiers, rubric & searchable glossary
        ├── analyze.tsx               # Quick Pitch & Guided Builder submission page
        ├── dashboard.tsx             # User's Innovator Workspace & summary stats
        ├── login.tsx                 # Sign-in page
        ├── register.tsx              # Account registration page
        ├── ideas/[id].tsx            # Idea workspace: versions, iterate, mentor chat
        └── community/
            ├── index.tsx             # Public Community Showcase (filter & sort)
            └── [id].tsx              # Public idea detail, upvoting & peer feedback
```

---

## Getting Started

### Prerequisites
- **Python 3.10+** and `pip`
- **Node.js 18+** and `npm`

### Option A — Windows PowerShell Script (`start.ps1`)

1. Install backend and frontend dependencies:
   ```powershell
   .\start.ps1 -Install
   ```
2. Start both the FastAPI backend and Next.js frontend:
   ```powershell
   .\start.ps1
   ```

### Option B — Manual Setup (Two Terminals)

**Terminal 1 — Backend (FastAPI on port `8000`):**
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 — Frontend (Next.js on port `3000`):**
```bash
cd frontend
npm install
npm run dev
```

### Local URLs
- **Frontend App:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **Interactive API Docs (Swagger):** http://localhost:8000/docs

---

## Environment Variables

### Backend (`backend/.env`)
Copy [`backend/.env.example`](backend/.env.example) to `backend/.env`:

```env
APP_NAME=LaunchLab
APP_VERSION=1.1.0
DEBUG=True
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
OPENROUTER_API_KEY=
OPENROUTER_MODEL=google/gemini-2.5-flash
DATABASE_URL=sqlite:///./validator.db
JWT_SECRET=replace-with-a-long-random-secret
```

- Leave `OPENROUTER_API_KEY` blank to run in local dataset benchmark mode.
- Always set a strong random `JWT_SECRET` and a persistent PostgreSQL `DATABASE_URL` in production.

### Frontend (`frontend/.env.local`)
Copy [`frontend/.env.example`](frontend/.env.example) to `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

If `NEXT_PUBLIC_API_URL` is omitted, [`frontend/lib/api.ts`](frontend/lib/api.ts) falls back to the Railway URL configured in [`frontend/vercel.json`](frontend/vercel.json).

---

## Seeding Demo Data

Populate sample users, 4 public startup ideas, mentor messages, upvotes, and peer feedback (idempotent—safe to re-run):

```bash
cd backend
python seed.py
```

Demo accounts created (password: `demo-password-123`):
- `ananya@launchlab.demo` (*College Student*)
- `rohan@launchlab.demo` (*First-Time Founder*)
- `maya@launchlab.demo` (*Hackathon Builder*)

---

## REST API Reference

### Health & Analysis
- `GET /` — Service status and endpoint links
- `GET /api/health` — Health check JSON
- `POST /analyze` — Stateless idea analysis *(Auth required)*

### Authentication (`/auth`)
- `POST /auth/register` — Register account, returns JWT + user (`201`)
- `POST /auth/login` — Authenticate user, returns JWT + user
- `GET /auth/me` — Get current authenticated user profile

### Private Workspace & Mentor (`/ideas` — Auth required, owner-scoped)
- `GET /ideas` — List user's saved idea summaries
- `POST /ideas` — Create idea and run `v1` analysis (`201`)
- `GET /ideas/{idea_id}` — Get idea details and all analysis versions
- `POST /ideas/{idea_id}/reanalyze` — Update pitch/context and append next version
- `PATCH /ideas/{idea_id}/visibility` — Toggle `is_public` (`true` / `false`)
- `DELETE /ideas/{idea_id}` — Delete idea and cascaded records (`204`)
- `GET /ideas/{idea_id}/chat` — Fetch AI Mentor conversation history
- `POST /ideas/{idea_id}/chat` — Send prompt to AI Mentor and persist reply

### Community Showcase (`/community`)
- `GET /community/ideas` — List public ideas (`?industry=...&sort=recent|top`)
- `GET /community/ideas/{idea_id}` — View public idea analysis & feedback
- `POST /community/ideas/{idea_id}/upvote` — Toggle upvote *(Auth required)*
- `POST /community/ideas/{idea_id}/feedback` — Submit categorized feedback *(Auth required, `201`)*

---

## Database Schema

Tables are initialized automatically on startup via `database.init_db()`:

- `users`: `id`, `name`, `email` (unique), `hashed_password`, `stage`, `created_at`
- `ideas`: `id`, `user_id` (FK), `title`, `idea_text`, `industry`, `target_audience`, `country`, `is_public`, `created_at`, `updated_at`
- `analysis_versions`: `id`, `idea_id` (FK), `version_number`, `idea_text`, `industry`, `target_audience`, `country`, `score`, `verdict`, `market_size_estimate`, `competition_level`, `strengths_json`, `risks_json`, `suggestions_json`, `details_json`, `analysis_mode`, `note`, `created_at`
- `mentor_messages`: `id`, `idea_id` (FK), `user_id` (FK), `role` (`"user"` | `"assistant"`), `content`, `created_at`
- `idea_feedback`: `id`, `idea_id` (FK), `author_id` (FK), `author_name`, `category`, `comment`, `created_at`
- `idea_upvotes`: `id`, `idea_id` (FK), `user_id` (FK), `created_at` (unique constraint on `idea_id`, `user_id`)

> **Note:** Locally, SQLite writes to `backend/validator.db`. When `VERCEL` is set with a relative SQLite URL, it uses `/tmp/validator.db`. PostgreSQL `postgres://` URLs are automatically normalized to `postgresql://`.

---

## Testing & Verification

### Backend Integration Tests
Runs against an isolated temporary SQLite database in offline dataset fallback mode:
```bash
cd backend
python -m unittest test_api.py -v
```

### Frontend Lint, Type Check & Production Build
```bash
cd frontend
npm run lint
npx tsc --noEmit
npm run build
```

---

## Deployment

- **Frontend (Vercel):** Configured via [`frontend/vercel.json`](frontend/vercel.json) as a Next.js project with `NEXT_PUBLIC_API_URL` build environment variable.
- **Backend (Railway):** Configured via [`backend/railway.json`](backend/railway.json) using Nixpacks and `uvicorn main:app --host 0.0.0.0 --port $PORT`.
- **Backend (Vercel Serverless):** Includes [`backend/vercel.json`](backend/vercel.json) and [`backend/api/index.py`](backend/api/index.py) to serve the FastAPI app as a serverless function.
- **CORS:** Configured in [`backend/main.py`](backend/main.py) to allow `http://localhost:3000`, `http://127.0.0.1:3000`, `https://rs-startuplaunch.vercel.app`, `https://*.vercel.app`, and entries in `ALLOWED_ORIGINS`.
