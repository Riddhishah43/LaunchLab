================================================================================
LaunchLab — AI Startup Idea Validator & Innovator Workspace (v1.1.0)
================================================================================
"Test Ideas Like a Founder Before You Build."

LaunchLab is a full-stack startup validation platform built for young
innovators, students, hackathon builders, and first-time founders. It helps
users turn raw startup ideas into structured viability diagnostics, a 9-block
Lean Canvas, customer-discovery interview questions, and a 14-day zero-budget
MVP validation checklist, while tracking iterative improvements across saved
versions and gathering peer feedback in a community showcase.

--------------------------------------------------------------------------------
1. KEY FEATURES
--------------------------------------------------------------------------------

A. Dual-Mode Startup Idea Analysis Engine
   - AI Mode (OpenRouter): Sends structured prompts to OpenRouter
     (default model: google/gemini-2.5-flash) to evaluate startup pitches and
     generate tailored diagnostics, Lean Canvas blocks, personas, interview
     questions, and 14-day checklists.
   - Deterministic Dataset Fallback Mode: Automatically activates if
     OPENROUTER_API_KEY is unset, unreachable, returns an error, or produces
     unparseable JSON. Benchmarks the idea against 923 real historical startups
     in backend/dataset.csv using category matching, acquisition rates, median
     funding, pitch detail heuristics, and comparable startup examples.

B. 5-Pillar Readiness & Viability Scoring
   - Overall Viability Score (0-100) mapped to three verdict tiers:
     * 75 - 100 : Promising
     * 50 - 74  : Needs refinement
     * 0  - 49  : Underdeveloped
   - 5-Pillar Readiness Breakdown (each scored 0-100):
     1. Problem Clarity
     2. Market Potential
     3. Differentiation
     4. Execution Feasibility
     5. Monetization
   - Market Size Estimate (TAM) and Competition Level (Low / Medium / High),
     plus 3 Strengths, 3 Risks, and 3 Actionable Suggestions.

C. Complete Startup Validation Kit
   - Target Persona & Suggested Low-Budget First-Week MVP
   - Instant 9-Block Lean Canvas:
     1. Problem              4. Unfair Advantage     7. Key Metrics
     2. Solution             5. Customer Segments    8. Revenue Streams
     3. Unique Value Prop    6. Channels             9. Cost Structure
   - 5 Tailored Customer-Discovery Interview Questions
   - Interactive 14-Day MVP Validation Checklist
   - Comparable Startups (category, funding raised, status) in dataset mode
   - Export & Sharing: Copy full report as Markdown or Print / Save as PDF

D. Flexible Idea Framing (/analyze)
   - Quick Pitch Mode: Freeform startup idea description with optional title,
     industry (17 supported sectors), target audience, and country.
   - Guided Builder Mode: Four structured prompts (Problem, Solution,
     Differentiation, Revenue Model) automatically composed into a pitch.
   - Built-in Sample Presets: AI Invoice Copilot (FinTech), Cold-Chain Sensor
     SaaS (AgriTech), and Carbon Audit Automation (ClimateTech).
   - Option to save directly to the user's private Workspace or run a one-off
     stateless analysis.

E. Versioned Innovator Workspace (/dashboard & /ideas/[id])
   - Private workspace listing all saved ideas with summary metrics (Saved
     Ideas, Average Score, Top Score).
   - Iterative Re-Analysis: Edit pitch or market context and re-analyze to
     create sequential versions (v1, v2, v3, ...) and compare score changes.
   - Accelerator Milestone Tracker (4 steps):
     01. Idea Framed (1+ version)
     02. Pitch Iterated (2+ versions)
     03. Mentor Reviewed (1+ AI Mentor message)
     04. Showcase Ready (Published to Community)

F. Context-Aware AI Startup Mentor Chat (/ideas/[id])
   - Conversational mentor embedded inside each idea's workspace, grounded in
     the idea's title, pitch, industry, target audience, latest score, verdict,
     risks, and suggestions (retains last 8 messages of context in AI mode).
   - Includes quick starter prompts (first 10 users, pricing model, $0-budget
     validation, biggest risk) and a keyword-guided offline fallback reply
     generator when OpenRouter is unavailable.

G. Community Showcase (/community & /community/[id])
   - Ideas are private by default and only appear publicly when the owner
     toggles "Publish to Community".
   - Browse public ideas with industry filtering and sorting ("recent" or
     "top" by upvotes and score).
   - Toggle upvotes (one per user per idea) and post categorized peer feedback
     (General, Strength, Risk, Suggestion).

H. Methodology, Founder Glossary & Themes (/how-it-works)
   - Explains score tiers, 5-pillar rubric, and dataset benchmarking.
   - Searchable Founder Glossary (TAM, Concierge MVP, Lean Canvas, CAC, LTV,
     Defensibility / Moat, Customer Discovery, Beachhead Market).
   - Theme switcher between Midnight Studio (Dark) and Clean Studio (Light),
     persisted in browser localStorage.

--------------------------------------------------------------------------------
2. TECH STACK
--------------------------------------------------------------------------------

Backend:
  - Python / FastAPI (>=0.115) & Uvicorn (>=0.34)
  - SQLAlchemy (>=2.0) ORM with SQLite (default local) or PostgreSQL
    (psycopg2-binary >=2.9)
  - Pydantic v2 & pydantic-settings for validation and configuration
  - PyJWT (>=2.9) + bcrypt (>=4.2) for JWT Bearer authentication
  - httpx (>=0.27) for async OpenRouter API calls

Frontend:
  - Next.js (^14.2.23, Pages Router) with React 18 & TypeScript (^5.7.3)
  - Tailwind CSS (^3.4.17) with PostCSS & Autoprefixer
  - Google Fonts: Plus Jakarta Sans & JetBrains Mono

--------------------------------------------------------------------------------
3. PROJECT DIRECTORY STRUCTURE
--------------------------------------------------------------------------------

AI startup validator/
|-- start.ps1                         # PowerShell script to install & run locally
|-- .env                              # Root environment file (optional/local)
|-- .gitignore
|-- readme.txt                        # Project documentation (this file)
|
|-- backend/
|   |-- main.py                       # FastAPI app, CORS, lifespan, /api/health, /analyze
|   |-- config.py                     # Pydantic Settings loaded from backend/.env
|   |-- database.py                   # SQLAlchemy engine, SessionLocal, init_db()
|   |-- models.py                     # ORM models: User, Idea, AnalysisVersion,
|   |                                 #   MentorMessage, IdeaFeedback, IdeaUpvote
|   |-- schemas.py                    # Pydantic request & response schemas
|   |-- auth.py                       # bcrypt hashing, JWT tokens, auth dependencies
|   |-- analyzer.py                   # OpenRouter AI analyzer & mentor chat + fallbacks
|   |-- fallback_analyzer.py          # Deterministic benchmark using dataset.csv
|   |-- dataset.csv                   # 923 historical startups dataset
|   |-- seed.py                       # Idempotent demo users, ideas, & feedback seeder
|   |-- test_api.py                   # FastAPI TestClient integration tests
|   |-- requirements.txt              # Python dependencies
|   |-- .env.example                  # Sample backend environment variables
|   |-- railway.json                  # Railway deployment config (Nixpacks + Uvicorn)
|   |-- vercel.json                   # Vercel rewrite routing to /api/index
|   |-- api/
|   |   `-- index.py                  # Vercel serverless FastAPI entrypoint
|   `-- routers/
|       |-- __init__.py
|       |-- auth_router.py            # /auth/register, /auth/login, /auth/me
|       |-- ideas_router.py           # /ideas CRUD, /reanalyze, /visibility, /chat
|       `-- community_router.py       # /community/ideas, /upvote, /feedback
|
`-- frontend/
    |-- package.json                  # Next.js scripts & dependencies
    |-- next.config.js                # Next.js configuration
    |-- tailwind.config.js            # Tailwind CSS configuration
    |-- postcss.config.js             # PostCSS configuration
    |-- tsconfig.json                 # TypeScript configuration
    |-- .env.example                  # Sample frontend environment variable
    |-- vercel.json                   # Vercel frontend config & API URL build env
    |-- public/
    |   `-- favicon.svg               # LaunchLab SVG icon
    |-- styles/
    |   `-- globals.css               # Global styles & dark/light theme rules
    |-- lib/
    |   |-- api.ts                    # fetch wrapper, JWT storage, network error helper
    |   |-- auth.tsx                  # AuthProvider & useAuth hook
    |   |-- theme.tsx                 # ThemeProvider & useTheme hook (dark/light)
    |   `-- types.ts                  # TypeScript types, industries, stages, examples
    |-- components/
    |   |-- Navbar.tsx                # Top navigation, mobile drawer, theme & auth UI
    |   |-- Footer.tsx                # Site footer & navigation links
    |   |-- AnalysisView.tsx          # Score gauge, 5-pillar bars, Lean Canvas, kit
    |   `-- MilestoneTracker.tsx      # 4-step Accelerator Milestone Journey tracker
    `-- pages/
        |-- _app.tsx                  # App wrapper (ThemeProvider, AuthProvider, fonts)
        |-- index.tsx                 # Landing page with preview tabs & FAQs
        |-- how-it-works.tsx          # Scoring tiers, rubric, & searchable glossary
        |-- analyze.tsx               # Quick Pitch & Guided Builder submission page
        |-- dashboard.tsx             # User's Innovator Workspace & summary stats
        |-- login.tsx                 # Sign-in page
        |-- register.tsx              # Account registration page (with innovator stage)
        |-- ideas/
        |   `-- [id].tsx              # Idea workspace: versions, iterate, mentor chat
        `-- community/
            |-- index.tsx             # Public Community Showcase (filter & sort)
            `-- [id].tsx              # Public idea detail, upvoting & peer feedback

--------------------------------------------------------------------------------
4. DATABASE SCHEMA (SQLALCHEMY MODELS)
--------------------------------------------------------------------------------

Tables initialized automatically on app startup via database.init_db():
  - users             : id, name, email (unique), hashed_password, stage, created_at
  - ideas             : id, user_id (FK), title, idea_text, industry,
                        target_audience, country, is_public, created_at, updated_at
  - analysis_versions : id, idea_id (FK), version_number, idea_text, industry,
                        target_audience, country, score, verdict,
                        market_size_estimate, competition_level, strengths_json,
                        risks_json, suggestions_json, details_json, analysis_mode,
                        note, created_at
  - mentor_messages   : id, idea_id (FK), user_id (FK), role ("user"|"assistant"),
                        content, created_at
  - idea_feedback     : id, idea_id (FK), author_id (FK), author_name, category,
                        comment, created_at
  - idea_upvotes      : id, idea_id (FK), user_id (FK), created_at
                        (unique constraint on idea_id + user_id)

Note: In local development, SQLite writes to backend/validator.db. When deployed
with VERCEL=1 and SQLite, it falls back to /tmp/validator.db. In production with
PostgreSQL, postgres:// URLs are normalized to postgresql://.

--------------------------------------------------------------------------------
5. REST API ENDPOINTS
--------------------------------------------------------------------------------

Health & Root:
  GET  /                              Basic status & links (/docs, /api/health)
  GET  /api/health                    Health check JSON
  POST /analyze                       Stateless idea analysis (Auth required)

Authentication (/auth):
  POST /auth/register                 Create account, returns JWT + user (201)
  POST /auth/login                    Authenticate user, returns JWT + user
  GET  /auth/me                       Get current authenticated user profile

Private Workspace & Mentor (/ideas — Auth required, owner-scoped):
  GET  /ideas                         List user's saved ideas (summaries)
  POST /ideas                         Create idea & run v1 analysis (201)
  GET  /ideas/{idea_id}               Get idea details & all analysis versions
  POST /ideas/{idea_id}/reanalyze     Update pitch/meta & append next version
  PATCH /ideas/{idea_id}/visibility   Toggle is_public (true/false)
  DELETE /ideas/{idea_id}             Delete idea and cascaded records (204)
  GET  /ideas/{idea_id}/chat          Fetch AI Mentor conversation history
  POST /ideas/{idea_id}/chat          Send prompt to AI Mentor & persist reply

Community Showcase (/community):
  GET  /community/ideas               List public ideas (?industry=...&sort=recent|top)
  GET  /community/ideas/{idea_id}     View public idea analysis & feedback
  POST /community/ideas/{idea_id}/upvote    Toggle upvote (Auth required)
  POST /community/ideas/{idea_id}/feedback  Submit categorized feedback (Auth required, 201)

Interactive Swagger/OpenAPI docs are served at: http://localhost:8000/docs

--------------------------------------------------------------------------------
6. RUNNING ON LOCALHOST
--------------------------------------------------------------------------------

Prerequisites:
  - Python 3.10+ and pip
  - Node.js 18+ and npm

Option A — Using start.ps1 (Windows PowerShell):
  1. Install dependencies (first time):
       .\start.ps1 -Install
  2. Start both backend and frontend servers:
       .\start.ps1

Option B — Manual Startup (two terminals):
  Terminal 1 (Backend — FastAPI on port 8000):
       cd backend
       pip install -r requirements.txt
       python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload

  Terminal 2 (Frontend — Next.js on port 3000):
       cd frontend
       npm install
       npm run dev

Local URLs:
  - Frontend App : http://localhost:3000
  - Backend API  : http://localhost:8000
  - API Docs     : http://localhost:8000/docs

Seeding Demo Data (Optional):
  Populate sample users, 4 public startup ideas, mentor messages, upvotes, and
  peer feedback (safe to re-run, skips existing records):
       cd backend
       python seed.py

  Demo Accounts Created by seed.py (password: demo-password-123):
    - ananya@launchlab.demo  (College Student)
    - rohan@launchlab.demo   (First-Time Founder)
    - maya@launchlab.demo    (Hackathon Builder)

--------------------------------------------------------------------------------
7. ENVIRONMENT VARIABLES
--------------------------------------------------------------------------------

Backend (backend/.env — see backend/.env.example):
  APP_NAME=LaunchLab
  APP_VERSION=1.1.0
  DEBUG=True
  ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
  OPENROUTER_API_KEY=          # Leave blank to use local dataset fallback
  OPENROUTER_MODEL=google/gemini-2.5-flash
  DATABASE_URL=sqlite:///./validator.db
  JWT_SECRET=replace-with-a-long-random-secret

Frontend (frontend/.env.local — see frontend/.env.example):
  NEXT_PUBLIC_API_URL=http://localhost:8000

Note: If NEXT_PUBLIC_API_URL is omitted, frontend/lib/api.ts falls back to the
production Railway API URL configured in frontend/vercel.json.

--------------------------------------------------------------------------------
8. TESTING & VERIFICATION
--------------------------------------------------------------------------------

Backend Integration Tests (uses an isolated temporary SQLite DB and offline
dataset fallback mode):
  cd backend
  python -m unittest test_api.py

Frontend Lint & Production Build:
  cd frontend
  npm run lint
  npm run build

--------------------------------------------------------------------------------
9. DEPLOYMENT OVERVIEW
--------------------------------------------------------------------------------

- Frontend: Configured for Vercel (frontend/vercel.json) as a Next.js app.
- Backend : Configured for Railway via Nixpacks (backend/railway.json running
            `uvicorn main:app --host 0.0.0.0 --port $PORT`) and also includes a
            Vercel serverless adapter (backend/vercel.json -> backend/api/index.py).
- CORS    : Configured in backend/main.py to allow localhost:3000,
            https://rs-startuplaunch.vercel.app, *.vercel.app preview URLs,
            and entries in ALLOWED_ORIGINS.
================================================================================
