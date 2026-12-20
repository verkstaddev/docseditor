# DocsEditor

A focused Google Docs-like editor. Write rich text, upload files, and share documents by link or by user.

Scope is intentionally narrow: the depth is in editing, upload and sharing. It is not a spreadsheet, slides or chat product.

## Features

- **Rich-text editor** (TipTap): bold, italic, underline, headings, lists, quote, code, links, text color, alignment.
- **Autosave**: title and content save 800 ms after you stop typing. A "Saving…" indicator shows the state.
- **File upload**: import `.txt`, `.md`, `.html` and `.docx` (converted to HTML with mammoth). The import becomes a new document.
- **Share by link**: turn on a share link with Viewer or Editor permission. Copy the link and send it. The link works without an account.
- **Share by user**: invite an existing user by email with Viewer or Editor permission. Remove access at any time.
- **Accounts**: email + password signup and signin. Sessions use a signed JWT in an httpOnly cookie.
- **Dashboard**: your documents and documents shared with you, sorted by last update. Create, delete and upload from here.
- **Access control**: owner, editor, viewer and no-access levels. Every read and write checks the level on the server.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- TipTap 3 editor
- Prisma 7 + PostgreSQL (`@prisma/adapter-pg`)
- `jose` (JWT), `bcryptjs` (password hashing), `zod` (input validation), `mammoth` (DOCX to HTML)

## Local setup

Requirements: Node.js 20+ and a PostgreSQL database.

```bash
npm install
cp .env.example .env    # then set DATABASE_URL and AUTH_SECRET
npx prisma migrate deploy
npm run dev
```

Open http://localhost:3000.

Environment variables:

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Secret used to sign session JWTs (use a long random string) |

There is no `.env.example` committed. Create `.env` with those two lines.

## Deploy

The app deploys to Vercel with no changes. Set `DATABASE_URL` and `AUTH_SECRET` in the project environment variables, then deploy the repository. The build command is `prisma generate && next build`. Run `npx prisma migrate deploy` against the production database once.

## Test accounts

There are no seeded accounts. Create one at `/signup`. To test sharing by user, create two accounts in two browser profiles.

## Project structure

```
prisma/schema.prisma          User, Document, Share models
prisma/migrations/            Initial SQL migration
src/lib/auth.ts               JWT + bcrypt helpers, session cookie
src/lib/access.ts             Access-level resolution (owner/edit/view/none)
src/lib/db.ts                 Prisma client singleton with pg adapter
src/app/api/auth/             signup, signin, signout, me
src/app/api/documents/        list, create, read, update, delete, shared, share
src/app/api/upload/           file import (txt, md, html, docx)
src/components/Editor.tsx     TipTap editor and toolbar
src/app/dashboard/            document list, create, upload
src/app/doc/[id]/             editor page with autosave and sharing panel
docs/ARCHITECTURE.md          Architecture note
docs/AI_WORKFLOW.md           AI workflow note
```

## More

- [Architecture note](docs/ARCHITECTURE.md)
- [AI workflow note](docs/AI_WORKFLOW.md)
- [Submission summary](SUBMISSION.md)
