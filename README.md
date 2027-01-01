<p align="center"><img src="https://raw.githubusercontent.com/cecilusmax33/cecilusmax33/main/assets/logos/reelmind-studio-logo.png" alt="reelmind-studio logo" width="220"></p>

# ReelMind Studio — AI Video Editing Suite

The AI-powered platform for video creators. ReelMind Studio pairs five specialist AI agents, a searchable document library, and a members portal so editors — from first cut to color grade — always have an expert on call.

## Features

- **5 specialist AI agents** — including Premiere Pro Pal and Resolve Guide Bot, plus Script Coverage and PDF / document Q&A on the Studio Pro tier
- **Agent chat with retrieval** — answers are grounded in indexed reference documents using Postgres full-text search (`tsvector` / `tsquery`), with an optional Groq-backed reply and a built-in local expert engine as fallback
- **Document library** — upload PDFs (parsed with `pdf-parse`), chunked and indexed for agent Q&A
- **Script coverage** — submit a script and get structured coverage
- **Accounts and tiers** — signup / login with bcrypt-hashed passwords and session cookies, free and Studio Pro access groups, and a members portal with upgrade flow

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Postgres + [Drizzle ORM](https://orm.drizzle.team)
- Auth: `bcryptjs` password hashing, database-backed sessions
- Optional: Groq API (`GROQ_API_KEY`) for agent replies

## Getting started

### Prerequisites

- Node.js 20+
- A Postgres database

### Setup

```bash
npm install
cp .env.example .env
# Edit .env and set DATABASE_URL (and GROQ_API_KEY if you want LLM replies)
npm run dev
```

Open http://localhost:3000.

The app seeds its agents, access groups, and reference knowledge on first run (`ensureSeeded` in the root layout).

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Postgres connection string, e.g. `postgresql://postgres:postgres@127.0.0.1:5432/app_db` |
| `GROQ_API_KEY` | No | Without it, agents use the local expert engine grounded in indexed documents |
| `GROQ_MODEL` | No | Defaults to `openai/gpt-oss-120b` |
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
    AGENTS --> ENGINE{"GROQ_API_KEY set?"}
    ENGINE -->|Yes| OAI["Groq model"]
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

## Recent changes

### 2027-01-01 — eslint-config-next bump to match Next.js

- **eslint-config-next 16.2.11 → 16.5.3** (manual catch-up; no Dependabot PR covered it). It now matches Next.js 16.5.3, which Cecil bumped Dec 30–31, 2026. The lockfile also picks up the matching `@next/eslint-plugin-next` 16.5.3 and its new nested dependencies.
- **sharp stays at 0.35.6, single copy** — the `overrides` pin restored this morning is untouched, and a clean `npm ci` installs sharp 0.35.6.
- **Current status:** this closes the last open item from this morning's note — eslint-config-next is no longer behind. The production build is still unverified without a live Postgres (see below).
- **What's next:** confirm the Neon database connection for this project so `next build` can be verified; Dependabot PR #2 should close itself once it sees the new lockfile.

### 2027-01-01 — PostCSS bump, Next.js already current

- **PostCSS 8.5.10 → 8.5.35** (Dependabot PR #2, applied directly; it supersedes PR #1's 8.5.34 proposal — PR #1 was closed unmerged on Dec 31, 2026 after the Next.js part was handled another way).
- **Next.js is already at 16.5.3** — Cecil bumped it himself on Dec 30–31, 2026 (16.2.11 → 16.3.3 → 16.5.3, the Dec 15 security release), which already covers PR #1's 16.4.5 target and the Critical CVEs behind it. No Next.js change in this update.
- **sharp stays at 0.35.6, single copy.** Next.js 16.5.3 itself requires `sharp ^0.35.6`, and the `overrides` field forcing sharp 0.35.6 (added Dec 3, 2026) is restored in `package.json` as belt-and-braces. Verified with a clean install: sharp 0.35.6 loads, libvips 8.18.8.
- **Known gaps:** the production build is still unverified without a live Postgres — the root layout runs `ensureSeeded()` on every render, so `next build` fails with no database. A Neon signup happened Dec 10, 2026, but whether it is connected to this project is unconfirmed; the build stays unverified until a `DATABASE_URL` is set. `eslint-config-next` is still 16.2.11 (not covered by this patch). Dependabot PR #2 proposes the same PostCSS 8.5.35 bump now applied directly, so it should close itself once it sees the new lockfile.

## Notes

- No lockfile was included in the original export — the first `npm install` will generate `package-lock.json`; commit that file.
- Never commit `.env` or real credentials. Use `.env.example` as the template.
