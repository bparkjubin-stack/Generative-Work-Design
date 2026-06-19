# Generative Work Design — Experiment Platform

A web-based experiment platform for studying AI-personalized work experience design.

## Experiment design (2×2 between-subjects)

|  | Standard display | AI-generated experience |
|---|---|---|
| **Standard content** | C1: Control | C3: Generic gamification |
| **AI-personalized content** | C2: Smart order | C4: Full GWD |

All participants complete 50 identical information verification tasks. Only the experience presentation differs across conditions.

## Tech stack

- **Next.js** (App Router) + TypeScript + Tailwind CSS
- **PostgreSQL** via Prisma ORM
- **OpenRouter API** → Claude / GPT / Gemini (configurable)
- **Railway** for deployment

## Local development

```bash
npm install
cp .env.example .env       # fill in your keys
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

## Deploy to Railway

### Step 1 — Push to GitHub

```bash
cd generative-work-design
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_USER/generative-work-design.git
git push -u origin main
```

### Step 2 — Set up Railway

1. Go to [railway.app](https://railway.app) and create a new project
2. Click **"Add Service"** → **Database** → **PostgreSQL**
3. Click **"Add Service"** → **GitHub Repo** → select your repo
4. Railway auto-detects Next.js and uses `railway.toml`

### Step 3 — Environment variables

In the web service settings, add:

| Variable | Value |
|---|---|
| `OPENROUTER_API_KEY` | Your key from [openrouter.ai/keys](https://openrouter.ai/keys) |
| `OPENROUTER_MODEL` | `anthropic/claude-sonnet-4` (or any model) |
| `ADMIN_PASSWORD` | Your admin password |
| `NEXT_PUBLIC_SITE_URL` | Your Railway app URL |

`DATABASE_URL` is auto-injected when you link the PostgreSQL service to the web service.

### Step 4 — Link database

In Railway, click the web service → **Variables** → **Add Reference** → select `DATABASE_URL` from your PostgreSQL service.

Deploy will trigger automatically.

## Project structure

```
src/
├── app/                    # Pages + API routes
│   ├── page.tsx            # Consent page
│   ├── survey/             # Preference questionnaire
│   ├── task/               # Task execution (condition routing)
│   ├── questionnaire/      # Post-task scales
│   ├── debrief/            # Study debrief
│   └── api/                # Backend endpoints
├── components/
│   ├── experiment/         # Shared task components
│   ├── conditions/         # C1-C4 condition views
│   └── experiences/        # C4 modes (adventure/garden/dashboard)
└── lib/
    ├── ai.ts               # OpenRouter API integration
    ├── assignment.ts       # Stratified random assignment
    ├── taskGenerator.ts    # Task pool + selection
    └── scoring.ts          # Response scoring
```

## Admin API

```
GET /api/admin?action=overview   # participant counts, averages
GET /api/admin?action=export     # full data export as JSON
```

Pass `Authorization: Bearer YOUR_ADMIN_PASSWORD` header.
