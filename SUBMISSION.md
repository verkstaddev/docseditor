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

## Screenshots

All screenshots are from the production build running locally (`npm run build && npm run start`).

1. [Landing](screenshots/01-landing.png)
2. [Dashboard](screenshots/02-dashboard.png)
3. [Editor with toolbar and autosave](screenshots/03-editor.png)
4. [Sharing panel: link access and invited user](screenshots/04-sharing.png)

## Walkthrough

[screenshots/walkthrough.webm](screenshots/walkthrough.webm) (17 s, WebM, no audio).

This is a slideshow of the four screenshots above with captions. It is not a live screen recording: the cloud browser could not record video from this session, so the walkthrough was built from real screenshots of the running app.

## Deploying

1. Create a Vercel project from https://github.com/verkstaddev/docseditor.
2. Set `DATABASE_URL` (PostgreSQL) and `AUTH_SECRET` (long random string) in production env vars.
3. Deploy. The build runs `prisma generate && next build`.
4. Run `npx prisma migrate deploy` once against the production database.

Note: a Vercel project named `docseditor` (team SLOP) exists with those two env vars set, but its Git deployments failed with `git_info_fail`: Vercel could not read the Git information for the repository. Use a fresh project or fix the GitHub access for that team.

The development database is a Prisma Postgres instance that expires on 2026-12-23 unless claimed. Claim link: https://create-db.prisma.io/claim?projectID=proj_ct2evcn6qd1wxk31fzz1z2yz. For a live deployment, claim it or use a different Postgres database and run the migration.

## AI usage summary

Built with the Freebuff coding agent. AI wrote most of the code; I directed scope, reviewed the access model and tested the flows. Details are in the AI workflow note.
