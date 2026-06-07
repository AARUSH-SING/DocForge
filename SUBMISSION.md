# Submission Checklist — Ajaia Docs

## Included in This Repository

| Deliverable | Location | Status |
|-------------|----------|--------|
| Source code | `/client`, `/server` | ✅ Complete |
| README with setup instructions | `README.md` | ✅ Complete |
| Architecture note | `ARCHITECTURE.md` | ✅ Complete |
| AI workflow note | `AI_WORKFLOW.md` | ✅ Complete |
| This submission index | `SUBMISSION.md` | ✅ Complete |
| Walkthrough video URL | `VIDEO_URL.txt` | ⚠️ Add your Loom/YouTube link |
| Live deployment URL | `README.md` + below | ⚠️ Deploy to Render, add URL |
| Demo screenshots | `screenshots/` | ⚠️ Optional — add after local run |

## Live Product URL

> **TODO:** Deploy via Render and paste URL here:
> `https://your-app.onrender.com`

## Test Credentials

| Email | Password | Notes |
|-------|----------|-------|
| alice@ajaia.com | password123 | Owner of welcome doc, shared with Bob |
| bob@ajaia.com | password123 | Has shared access to welcome doc |
| carol@ajaia.com | password123 | Use for sharing demo |

## Feature Status

### Working End-to-End
- Login with seeded accounts
- Create, rename, edit, auto-save, reopen documents
- Rich text formatting (bold, italic, underline, H1–H3, bullet/numbered lists)
- Import `.txt` and `.md` files as new documents
- Share document with another user; revoke access
- Owned vs shared document lists with badges
- Persistence across browser refresh
- Delete (owner only)
- API integration tests (`npm test`)

### Intentionally Incomplete
- Real-time collaborative editing (no WebSockets/OT)
- `.docx` file import
- OAuth / registration
- Role-based permissions (view-only vs edit)
- Version history, comments, export
- E2E browser tests

### Next 2–4 Hours
1. Deploy to Render and record walkthrough video
2. Add `.docx` import via mammoth.js
3. WebSocket presence indicator ("Bob is viewing")
4. Playwright E2E test for login → edit → share flow

## Google Drive Folder Contents

Upload this entire repository plus:
- [ ] `VIDEO_URL.txt` (with actual link)
- [ ] Live URL in README and this file
- [ ] Optional: `screenshots/` folder with 3–4 demo images

## Quick Start for Reviewers

```bash
npm run install:all
npm run db:setup
npm run dev
# Open http://localhost:5173
# Login: alice@ajaia.com / password123
```

On Windows PowerShell, use `npm run` commands (not `&&` chains), or run `.\setup.ps1`.
