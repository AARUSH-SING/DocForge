# AI Workflow Note — Ajaia Docs

## Tools Used

- **Cursor (Claude)** — primary coding assistant for scaffolding, implementation, and documentation
- **Prior knowledge** — TipTap, Prisma, Express patterns from prior projects

## Where AI Materially Sped Up Work

| Area | AI contribution | Time saved |
|------|----------------|------------|
| Project scaffolding | Generated monorepo structure, package.json files, Prisma schema, route boilerplate | ~45 min |
| TipTap integration | Toolbar component, extension setup, ProseMirror CSS | ~30 min |
| API route logic | CRUD + sharing endpoints with Zod validation | ~30 min |
| Test suite | Supertest integration tests for sharing flow | ~20 min |
| Documentation | README, architecture note, submission checklist drafts | ~25 min |
| CSS layout | Dashboard grid, editor chrome, login page styling | ~20 min |

**Total estimated savings: ~2.5–3 hours** on a project that would otherwise take 6–8 hours solo.

## What I Changed or Rejected from AI Output

1. **Rejected: Redux/Zustand for state** — AI initially suggested a global doc store. Replaced with local component state + a thin API client. Simpler and sufficient.

2. **Changed: Auth approach** — AI proposed session cookies with express-session. Switched to stateless JWT to avoid session store complexity and simplify the Render deploy.

3. **Changed: File upload scope** — AI suggested supporting `.docx` with mammoth.js out of the box. Scoped down to `.txt`/`.md` to ship reliably; documented `.docx` as a follow-up.

4. **Rejected: Separate frontend/backend deploys** — AI suggested Vercel + Railway. Chose single Express service serving static files to reduce deploy surface and keep SQLite on one disk.

5. **Fixed: Auto-save race condition** — AI's first EditorPage draft fired saves before TipTap content loaded, causing empty overwrites. Added `contentLoadedRef` guard.

6. **Fixed: Production static serving** — Adjusted Express catch-all route to only serve `client/dist` when built, avoiding dev-mode 404s.

## How I Verified Correctness

### API / Backend
- Ran `vitest` integration tests covering create → share → edit → permission denial
- Manually tested all endpoints with curl during development
- Zod validation catches malformed input before it hits Prisma

### Frontend / UX
- Walked through full user flows: login → create → format text → refresh → content persists
- Tested sharing across two browser profiles (Alice shares, Bob sees in "Shared with me")
- Verified upload with sample `.md` and `.txt` files
- Checked responsive layout at mobile width

### Reliability
- Confirmed auto-save debounce doesn't fire during initial content load
- Tested 401 handling (expired/missing token redirects to login)
- Verified delete is owner-only (403 for shared users)

### Deployment
- `npm run build && npm start` smoke test serves both API and UI from one port
- `render.yaml` build command runs migrate + seed + build in correct order

## Judgment Calls AI Didn't Make

- Prioritizing sharing depth over real-time collaboration
- Choosing SQLite over Postgres for zero-cost deploy
- Scoping file upload to import-into-document (not generic attachments)
- Writing one meaningful integration test instead of many shallow unit tests
- Keeping the UI clean and minimal rather than feature-rich

AI accelerated execution; product and architecture decisions were mine.
