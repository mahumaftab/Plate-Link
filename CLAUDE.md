# PlateLink backend

PlateLink lets people contact a vehicle's owner via its license plate number without exposing phone numbers.
This is the backend API. Implemented so far: **authentication** and **vehicle registration**.

## Stack

TypeScript, Node.js, Express, PostgreSQL, Prisma, Zod.

## Working rules

- Inspect existing code before modifying it. Match the patterns already in the file.
- Only touch files related to the task. Do not modify unrelated files.
- Current scope: auth (signup, login, logout, sessions) and vehicle registration (create/list/delete own vehicles). Do not build
  plate search/OCR, messaging, notifications, calling, AI, or frontend features unless explicitly asked.
- The owner is learning TypeScript and backend development: prefer clear, readable code over clever code.
  Explain non-obvious choices in a short comment.
- Avoid over-engineering: no abstractions "for later", no generic base classes, no plugin systems.
- Avoid unnecessary dependencies. Before adding a package, check whether Node, Express, Prisma, or Zod already covers it.

## TypeScript

- `strict: true`. No `any`; use `unknown` and narrow it.
- Explicit return types on exported functions.
- Derive request types from Zod schemas (`z.infer`) rather than duplicating them.
- Extend Express types (e.g. `req.user`) once in a `.d.ts` file, not with casts at call sites.

## Security

- Passwords are hashed with a slow, salted algorithm (argon2id). Never store or log plaintext passwords.
- Never return `passwordHash` (or any secret) in API responses.
- Session cookies are `httpOnly`, `sameSite: "lax"`, `secure` in production, with an explicit expiry.
- Do not log request bodies, passwords, tokens, or session IDs.
- Auth error messages must not reveal whether an email exists ("Invalid email or password").
- Rate-limit login and signup endpoints.

## Environment variables

- All config comes from `process.env`, read and validated once at startup with Zod in `src/config/env.ts`.
  Fail fast with a clear message if a required variable is missing or invalid.
- `.env` is git-ignored. `.env.example` lists every variable with a placeholder value and is kept up to date.
- Never hard-code secrets, connection strings, or ports.

## Authentication

- Session-based auth: server-side sessions stored in PostgreSQL, session ID in an httpOnly cookie.
- Session IDs are generated with `crypto.randomBytes`; only a hash of the ID is stored in the database.
- Auth middleware loads the session + user and attaches `req.user`; protected routes use it. No route reads cookies directly.
- Expired sessions are treated as unauthenticated (`401`) and deleted.
- Logout deletes the session server-side and clears the cookie.

## Validation

- Every request body/params/query is validated with a Zod schema before reaching a handler.
- Validation happens in middleware; handlers receive already-typed data.
- Invalid input returns `400` with a structured error body.

## Error handling

- One central Express error-handling middleware. Handlers throw or `next(err)`; they do not build error responses themselves.
- Use a small `AppError` class (`statusCode`, `message`) for expected errors.
  Unexpected errors return `500` with a generic message and are logged server-side.
- Consistent JSON error shape: `{ "error": { "message": string, "details"?: unknown } }`.
- Wrap async handlers so rejected promises reach the error middleware.

## Database

- Prisma is the only way to access PostgreSQL. No raw SQL unless Prisma cannot express the query.
- Schema changes go through `prisma migrate dev` with a descriptive migration name. Never edit applied migrations.
- Instantiate `PrismaClient` once (`src/lib/prisma.ts`) and import it.
- `email` is unique and stored lowercased/trimmed.

## Verification

- `npm run typecheck` (`tsc --noEmit`) must pass before work is considered done.
- `npm run build` must succeed and the server must start after structural changes.
- Manually exercise new endpoints (curl / REST client) and confirm the expected status codes and error bodies.
- Automated tests are not required in this phase; if added later, they cover the auth flows first.
