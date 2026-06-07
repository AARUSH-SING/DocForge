# Ajaia Docs

A lightweight collaborative document editor built for the Ajaia full-stack assignment. Create, edit, import, and share rich-text documents with a clean browser-based experience.

## Live Demo

> **Deploy before submitting:** Follow [Deployment](#deployment) below, then add your live URL here and in `SUBMISSION.md`.

## Features

| Feature | Status |
|---------|--------|
| Create, rename, edit, save documents | ✅ |
| Rich text: bold, italic, underline, headings, lists | ✅ |
| Auto-save (1.5s debounce) | ✅ |
| Import `.txt` / `.md` files (max 2 MB) | ✅ |
| Share documents with teammates | ✅ |
| Owned vs shared document lists | ✅ |
| Persistence (SQLite + Prisma) | ✅ |
| Seeded demo accounts | ✅ |
| API integration tests | ✅ |

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, TipTap, React Router
- **Backend:** Node.js, Express 5, TypeScript, Prisma, SQLite
- **Auth:** JWT with bcrypt-hashed passwords (seeded users)

## Prerequisites

- Node.js 20+
- npm 10+

## Local Setup

```bash
# 1. Install dependencies
npm run install:all

# 2. Set up database (migrate + seed)
npm run db:setup

# 3. Start dev servers (API on :3001, UI on :5173)
npm run dev
```

**Windows PowerShell note:** Do not chain commands with `&&` in PowerShell 5.1 — it is not supported. Use the `npm run` commands above, or run:

```powershell
.\setup.ps1
```

Open **http://localhost:5173** in your browser.

## Test Accounts

All seeded users share the password `password123`:

| Email | Name |
|-------|------|
| alice@ajaia.com | Alice Chen |
| bob@ajaia.com | Bob Martinez |
| carol@ajaia.com | Carol Williams |

**Sharing demo flow:**
1. Log in as **Alice** — she owns "Welcome to Ajaia Docs", already shared with Bob
2. Log in as **Bob** — see the doc under "Shared with me", edit it
3. As **Alice**, open any doc → Share → grant access to **Carol**

## Running Tests

```bash
npm test
```

Runs Vitest + Supertest integration tests against the document sharing API.

## Production Build

```bash
npm run build    # builds client → client/dist, compiles server → server/dist
npm start        # serves API + static frontend on :3001
```

## Deployment

### Render (recommended, free tier)

1. Push this repo to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Connect the repo; Render will read `render.yaml` automatically
4. Deploy — the build step runs migrations, seeds data, and builds the client

Set `JWT_SECRET` in Render dashboard (or let Render auto-generate via `render.yaml`).

### Manual deploy

Any Node host that supports persistent disk for SQLite works. Set env vars from `server/.env.example`, run `npm run build`, then `npm start`.

## File Upload Limits

- **Supported:** `.txt`, `.md`, `.markdown`
- **Max size:** 2 MB
- Plain text is converted to HTML paragraphs on import

## Project Structure

```
├── client/          React + TipTap frontend
├── server/          Express API + Prisma
│   ├── prisma/      Schema, migrations, seed
│   └── src/         Routes, middleware, tests
├── ARCHITECTURE.md  Design decisions
├── AI_WORKFLOW.md   How AI was used
└── SUBMISSION.md    Deliverables checklist
```

## What's Intentionally Out of Scope

- Real-time collaborative editing (OT/CRDT)
- OAuth / SSO
- Role-based permissions beyond owner vs shared editor
- `.docx` parsing (would add mammoth.js dependency)
- Version history, comments, export

See `ARCHITECTURE.md` for full prioritization rationale.
