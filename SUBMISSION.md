# Submission

## Product

DocsEditor: a focused document editor with rich-text editing, file upload, and sharing by link and by user.

- Source: https://github.com/verkstaddev/docseditor
- Live URL: added by the submitter after deployment.
- Demo accounts: none seeded. Create an account at `/signup`; create a second account to test user sharing.

## What is included

- **Rich-text editing**: TipTap with toolbar (bold, italic, underline, headings, lists, quote, code, links, color, alignment) and autosave.
- **Upload**: `.txt`, `.md`, `.html`, `.docx` import as new documents.
- **Sharing**: link sharing (view/edit) that works without an account, plus per-user invites by email.
- **Auth**: email + password, JWT in httpOnly cookie.
- **Persistence**: PostgreSQL via Prisma 7. Users, documents and shares.
- **Access logic**: server-side owner/editor/viewer checks on every route.

## Documents

- [README](README.md): setup, run and structure.
- [Architecture note](docs/ARCHITECTURE.md): data model, access rules, API, editor, limits.
- [AI workflow note](docs/AI_WORKFLOW.md): tools, speed-ups, changes, verification.

## Walkthrough and screenshots

- Walkthrough video: TODO
- Screenshots: TODO

## Deploying

1. Create a Vercel project from https://github.com/verkstaddev/docseditor.
2. Set `DATABASE_URL` (PostgreSQL) and `AUTH_SECRET` (long random string) in production env vars.
3. Deploy. The build runs `prisma generate && next build`.
4. Run `npx prisma migrate deploy` once against the production database.

## AI usage summary

Built with the Freebuff coding agent. AI wrote most of the code; I directed scope, reviewed the access model and tested the flows. Details are in the AI workflow note.
