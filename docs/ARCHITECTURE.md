# Architecture

DocsEditor is one Next.js application. The browser runs React pages and the TipTap editor. API route handlers run on the server, and Prisma reads and writes PostgreSQL.

## Data model

Three tables (`prisma/schema.prisma`):

- **User**: id, email (unique), passwordHash, name, timestamps.
- **Document**: id, title, content (HTML), ownerId, timestamps, `isPublic`, `shareToken` (unique, nullable), `sharePermission` (VIEW | EDIT).
- **Share**: documentId + userId (unique pair), permission (VIEW | EDIT).

A user owns many documents. A document can have many per-user shares. Deleting a user or a document cascades to its shares.

## Access control

`src/lib/access.ts` has one function, `getAccess(docId, userId, token)`. It returns a level: `owner`, `edit`, `view` or `none`, in this order:

1. The signed-in user owns the document → `owner`.
2. The signed-in user has a Share row → `edit` or `view` from the row.
3. The link token matches `document.shareToken` → `edit` or `view` from `sharePermission`.
4. The document is public → `view`.
5. Otherwise → `none`.

Every API route calls `getAccess` before it reads or writes. Write routes also call `canEdit`. The client never decides access on its own; the UI only hides controls, and the server checks again. An anonymous visitor with a link token can read a shared document and, when the link is an Editor link, save changes with that token.

## API surface

| Route | Methods | Notes |
| --- | --- | --- |
| `/api/auth/signup` | POST | Creates a user, sets the session cookie |
| `/api/auth/signin` | POST | Verifies password, sets the session cookie |
| `/api/auth/signout` | POST | Clears the cookie |
| `/api/auth/me` | GET | Returns the current user or null |
| `/api/documents` | GET, POST | List own + shared docs; create a document |
| `/api/documents/[id]` | GET, PATCH, DELETE | Read (with `?t=token`), update, delete (owner only) |
| `/api/documents/shared` | GET | List documents shared with the user |
| `/api/documents/[id]/share` | GET, POST, PATCH, DELETE | Read share state; invite by email; enable/disable link; remove share |
| `/api/upload` | POST | Multipart import of txt, md, html, docx |

Inputs are validated with `zod`. Passwords are hashed with bcrypt. Sessions are a JWT signed with `AUTH_SECRET` and stored in an httpOnly, sameSite cookie.

## Editor and autosave

`src/components/Editor.tsx` wraps TipTap. It stores HTML in `Document.content`. The editor page (`src/app/doc/[id]/DocPageInner.tsx`) loads the document, then schedules a PATCH 800 ms after the last title or content change. The editor is read-only when the access level is `view`.

## Upload

`/api/upload` parses the multipart form. `.txt` and `.md` are escaped and wrapped in a paragraph with line breaks. `.html` is stored as HTML and the `<title>` is used as the title. `.docx` is converted to HTML with mammoth. The result is saved as a new document owned by the signed-in user.

## Known limits

- No real-time collaboration. Two editors on one document can overwrite each other; the last save wins.
- No rich markdown conversion: `.md` files come in as plain text paragraphs.
- Invites require the invitee to have an account already.
- Upload size is limited by the hosting platform's request limit.
