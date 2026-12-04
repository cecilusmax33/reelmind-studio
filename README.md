<p align="center"><img src="https://raw.githubusercontent.com/cecilusmax33/cecilusmax33/main/assets/logos/reelmind-studio-logo.png" alt="reelmind-studio logo" width="220"></p>

# ReelMind Studio — AI Video Editing Suite

The AI-powered platform for video creators. ReelMind Studio pairs five specialist AI agents, a searchable document library, and a members portal so editors — from first cut to color grade — always have an expert on call.

## Features

- **5 specialist AI agents** — including Premiere Pro Pal and Resolve Guide Bot, plus Script Coverage and PDF / document Q&A on the Studio Pro tier
- **Agent chat with retrieval** — answers are grounded in indexed reference documents using Postgres full-text search (`tsvector` / `tsquery`), with an optional OpenAI-backed reply and a built-in local expert engine as fallback
- **Document library** — upload PDFs (parsed with `pdf-parse`), chunked and indexed for agent Q&A
- **Script coverage** — submit a script and get structured coverage
- **Accounts and tiers** — signup / login with bcrypt-hashed passwords and session cookies, free and Studio Pro access groups, and a members portal with upgrade flow

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Postgres + [Drizzle ORM](https://orm.drizzle.team)
- Auth: `bcryptjs` password hashing, database-backed sessions
- Optional: OpenAI API (`OPENAI_API_KEY`) for agent replies

## Getting started

### Prerequisites

- Node.js 20+
- A Postgres database

### Setup

```bash
npm install
cp .env.example .env
# Edit .env and set DATABASE_URL (and OPENAI_API_KEY if you want LLM replies)
npm run dev
```

Open http://localhost:3000.

The app seeds its agents, access groups, and reference knowledge on first run (`ensureSeeded` in the root layout).

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Postgres connection string, e.g. `postgresql://postgres:postgres@127.0.0.1:5432/app_db` |
| `OPENAI_API_KEY` | No | Without it, agents use the local expert engine grounded in indexed documents |
| `OPENAI_MODEL` | No | Defaults to `gpt-4o-mini` |
| `NODE_ENV` | No | Set to `production` in production (enables secure session cookies) |

> `drizzle.config.json` contains a local-development database URL placeholder (`postgres:postgres@127.0.0.1`) for Drizzle Kit. Override it with your own local credentials and never commit a real production URL.

## Scripts

```bash
npm run dev        # start the dev server
npm run build      # production build
npm run start      # run the production build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

## Project structure

```
src/
  app/          # App Router pages and API routes (agents, auth, coverage, documents, portal, health)
  components/   # ChatWindow, DocumentUploadForm, Navbar, ScriptCoverageForm, UpgradeButton
  db/           # Drizzle schema, client, and seed data
  lib/          # ai (retrieval + replies), auth, coverage, knowledge, markdown
```

## Visual overview

### Project layout

```mermaid
flowchart TD
    U["User - browser"] --> APP["Next.js app - App Router"]
    APP --> AUTH["Auth - signup and login, DB sessions"]
    APP --> AGENTS["5 specialist AI agents"]
    APP --> DOCS["Documents - upload and PDF parsing"]
    APP --> SCRIPT["Script coverage"]
    AGENTS --> ENGINE{"OPENAI_API_KEY set?"}
    ENGINE -->|Yes| OAI["OpenAI model"]
    ENGINE -->|No| LOCAL["Built-in local expert engine"]
    DOCS --> SEARCH["Full-text document search grounding agent chat"]
    APP --> DB[("Postgres - Drizzle ORM")]
    AUTH --> DB
    DOCS --> DB
```

### Mindmap

```mermaid
mindmap
  root((ReelMind Studio))
    AI agents
      Specialist agent chat
      Document-grounded answers
      Local expert fallback
    Documents
      Upload
      PDF parsing
      Full-text search
    Script coverage
      Analysis and feedback
    Accounts
      Signup and login
      Free tier
      Studio Pro tier
    Stack
      Next.js and React
      Postgres and Drizzle
      Tailwind
```

### Screenshots and artwork

No UI screenshots are stored in this repository yet. The project logo above is the brand artwork in use. Capture list for a future gallery: agent chat with a document open, the document library, and a script-coverage report - screenshots are binary files, so they are added by direct upload to a `docs/screenshots/` folder.


## Notes

- No lockfile was included in the original export; a `package-lock.json` has since been generated and committed — keep it committed so dependency versions stay pinned.
- Never commit `.env` or real credentials. Use `.env.example` as the template.
- **Security update (December 3, 2026):** Dependabot flagged three dependencies. Next.js was bumped 16.2.6 → 16.2.11 and postcss 8.5.8 → 8.5.10 (commit `00421b4d`). sharp — a transitive dependency of Next.js that was pinned at 0.34.5, inside the range hit by the libvips / librsvg advisories (fixed in sharp 0.35.5+) — is now forced to 0.35.6 via the `overrides` field in `package.json`, since Next.js's own range (`^0.34.5`) cannot reach the fixed line. Verified with a clean `npm install`: a single sharp 0.35.6 in the tree and the library loads normally.
