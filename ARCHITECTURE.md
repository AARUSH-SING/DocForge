# Architecture Note — Ajaia Docs

## Goal

Ship the strongest working slice of a collaborative document editor within a tight timebox, prioritizing end-to-end flows reviewers can actually test.

## What I Prioritized

### 1. Document editing depth (highest priority)

Chose **TipTap** (ProseMirror-based) over a plain `contentEditable` div or a heavier editor like Slate. TipTap gives:

- Reliable rich-text formatting (bold, italic, underline, headings, lists)
- HTML serialization that maps cleanly to a single `content` column in SQLite
- A focused toolbar without building formatting logic from scratch

Auto-save with a 1.5-second debounce keeps the UX feeling like a real editor without hammering the API on every keystroke.

### 2. Sharing as a first-class product concept

Rather than bolting sharing on at the end, the data model separates **ownership** from **access**:

```
User ──owns──▶ Document ◀──shared via── DocumentShare ──▶ User
```

The dashboard explicitly splits documents into "Owned by me" and "Shared with me" with visual badges. The API enforces:

- Only owners can share or revoke access
- Shared users can read and edit
- Only owners can delete

This is enough to demonstrate intent without building RBAC.

### 3. Pragmatic auth

Full OAuth was deprioritized. Instead:

- Seeded users with bcrypt-hashed passwords
- JWT tokens (7-day expiry) stored in `localStorage`
- Login page surfaces demo accounts for zero-friction reviewer testing

### 4. File import over attachment storage

Upload converts `.txt`/`.md` into a new editable document. This is more product-relevant than generic file attachments for a document editor, and avoids needing blob storage.

### 5. Single-service deployment

Express serves both the API (`/api/*`) and the built React app. One process, one deploy target (Render free tier), no CORS headaches in production.

## Data Model

```prisma
User          id, email, name, password
Document      id, title, content (HTML), ownerId, timestamps
DocumentShare id, documentId, userId (unique pair)
```

SQLite via Prisma keeps local setup to `prisma migrate dev` with zero external services.

## API Surface

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/login` | Authenticate |
| GET | `/api/auth/users` | List users (for share picker) |
| GET | `/api/documents` | List owned + shared |
| POST | `/api/documents` | Create |
| GET/PUT/DELETE | `/api/documents/:id` | CRUD |
| POST | `/api/documents/:id/share` | Grant access |
| DELETE | `/api/documents/:id/share/:userId` | Revoke |
| POST | `/api/upload` | Import text file |

Validation uses **Zod** on all write endpoints. Errors return `{ error: string }` with appropriate HTTP status codes.

## Frontend Architecture

```
AuthContext (JWT + user)
  └── React Router
        ├── LoginPage
        ├── DashboardPage (doc lists, create, upload)
        └── EditorPage (TipTap + toolbar + share sidebar)
```

The API client (`client/src/api.ts`) is a thin fetch wrapper — no Redux or React Query needed at this scale.

## Testing Strategy

One meaningful integration test suite (`server/src/documents.test.ts`) covers the sharing contract:

- Create document as owner
- Share with another user
- Shared user can read/edit
- Shared user cannot re-share
- Document appears in shared list

This tests the most business-critical path rather than snapshot-testing UI components.

## Tradeoffs

| Decision | Why | Cost |
|----------|-----|------|
| SQLite | Zero-config, free deploy | No horizontal scaling; file must persist on disk |
| HTML in DB | Simple, TipTap native | Harder to diff/version later |
| No WebSockets | Saves 4+ hours | No live cursors or concurrent edit awareness |
| Seeded auth | Fast reviewer onboarding | Not production auth |
| `.txt`/`.md` only | No extra parser deps | No Word import |

## Next 2–4 Hours

1. **Real-time presence** — WebSocket "who's viewing" indicator (stretch, not OT)
2. **`.docx` import** — mammoth.js to HTML
3. **Export** — download as `.md` or `.html`
4. **E2E test** — Playwright happy path through login → edit → share
