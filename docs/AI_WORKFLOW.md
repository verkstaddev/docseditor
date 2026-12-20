# AI workflow note

## Tools used

- **Freebuff coding agent**: built the application end to end in this repository: scaffold, schema, API routes, editor, pages and docs. It ran commands in a Linux sandbox and edited files directly.
- **GitHub integration**: pushed source files to `verkstaddev/docseditor`.
- **Vercel integration**: attempted deployment (see below).

No AI code-generation service was added to the product. The app itself has no AI features.

## Where AI sped up work

- **Scaffold and dependency setup**: Next.js + Prisma 7 + TipTap install, Prisma adapter wiring and the first migration. This removed most boilerplate time.
- **Repeated CRUD routes**: auth, documents and sharing handlers. Generating these from a clear access model was fast; each route follows the same `getAccess` pattern.
- **Editor toolbar**: the TipTap toolbar (bold, italic, headings, lists, alignment, color, links) is long and repetitive. AI drafted it quickly.
- **Docs**: README, this note and the architecture note.

## What was changed or rejected

- **NextAuth**: rejected in favor of a small custom JWT cookie. Fewer moving parts, no extra dependency, and simple checks in route handlers.
- **Autosave on every keystroke**: rejected. Debounced 800 ms to cut write traffic.
- **Client-side access checks only**: rejected. Every route re-checks access on the server with `getAccess`.
- **`.md` to rich HTML conversion**: simplified to escaped plain-text paragraphs. The shortcut is listed as a known limit instead of a hidden gap.
- **Vercel git deployment**: the deployment failed with `git_info_fail` (Vercel could not read the Git information for the repository). I did not work around it; the user chose to deploy themselves.

## How correctness, UX and reliability were verified

- **Build**: `npm run build` passes (TypeScript + Next.js production build).
- **API tests by hand**: signup, signin and session; create, rename and delete a document; autosave; upload of txt and docx; link sharing as an anonymous viewer; invite by email to a second user. Access was checked: a viewer cannot PATCH, a removed share loses access, and a wrong link token gets 404.
- **Access matrix**: reviewed `getAccess` against the four levels (owner, edit, view, none) and confirmed each route uses it.
- **UX**: ran the dev server and walked the main paths: landing → signup → dashboard → editor → share panel.

## What was not verified

- The live Vercel URL. The user deploys separately.
- Real multi-user concurrency. Last save wins, as noted in the architecture note.
- Mobile screens.

## AI mistakes caught

- Next.js 16 requires a Suspense boundary around `useSearchParams`/`useParams`; the first doc page build failed until that was fixed.
- The session hook had a loose type; the production build surfaced it and it was fixed.
