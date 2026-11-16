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

## Notes

- No lockfile was included in the original export — the first `npm install` will generate `package-lock.json`; commit that file.
- Never commit `.env` or real credentials. Use `.env.example` as the template.
