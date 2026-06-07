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

> **Note:** SQLite data may reset when a free-tier service restarts. Demo accounts are re-seeded on each deploy.

### Option A — Railway (easiest alternative to Render)

1. Push this repo to GitHub
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
3. Select your repo
4. Open the service → **Settings** → set:
   - **Build Command:** `npm run install:all && cd server && npx prisma generate && cd .. && npm run build`
   - **Start Command:** `cd server && npx prisma migrate deploy && npx prisma db seed && node dist/index.js`
5. **Variables** tab → add:
   - `DATABASE_URL` = `file:./prod.db`
   - `JWT_SECRET` = any long random string
   - `NODE_ENV` = `production`
6. **Settings** → **Networking** → **Generate Domain**

You get a URL like `https://ajaia-docs-production.up.railway.app`

Railway gives ~$5 free credit/month — enough for assignment review.

---

### Option B — Fly.io (Docker, reliable)

1. Install the CLI: https://fly.io/docs/hands-on/install-flyctl/
2. Sign up: `fly auth signup`
3. From the project root:

```bash
fly launch --no-deploy
fly secrets set JWT_SECRET=your-random-secret-here
fly deploy
```

4. Open the app: `fly open`

Uses the included `Dockerfile` and `fly.toml`.

---

### Option C — Koyeb (free tier, no credit card on signup)

1. Go to [koyeb.com](https://www.koyeb.com) → **Create App** → **GitHub**
2. Select your repo
3. **Builder:** Dockerfile (auto-detected)
4. **Environment variables:**
   - `JWT_SECRET` = random string
   - `DATABASE_URL` = `file:./prod.db`
5. Deploy → copy the `.koyeb.app` URL

---

### Option D — Render

See `render.yaml`. If builds fail, try Railway or Fly.io instead — they tend to be more reliable for Node monorepos.

### Manual / local production test

```bash
npm run build
cd server && npx prisma migrate deploy && npx prisma db seed && node dist/index.js
```

Open **http://localhost:3001**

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
