# PlateLink Backend — Project Status

## 1. Project Name
**PlateLink** (Backend API)

## 2. Current Project Scope
PlateLink enables users to contact a vehicle owner via license plate without revealing phone numbers.
The current scope is strictly limited to:
* **Authentication**: Signup, login, logout, current user retrieval (`/me`), server-side session management.
* **Vehicle Registration**: Create, list own, and delete own vehicles.

All other features (search, OCR, messaging, calling, notifications, frontend, AI) are out of scope.

## 3. Current Technology Stack
* **Language & Runtime**: TypeScript 5.9 (Strict mode, ES2022, NodeNext resolution), Node.js (CommonJS)
* **Framework**: Express 5.2
* **Database & ORM**: PostgreSQL, Prisma 7.10 (with `@prisma/adapter-pg` driver adapter; generated client at `src/generated/prisma`)
* **Validation & Config**: Zod 4.6
* **Security & Auth**: Argon2 (argon2id for password hashing), crypto (`randomBytes` + SHA-256 for sessions), cookie-parser, helmet, express-rate-limit
* **Build Tooling**: `tsc` (transpilation to `dist/`), `tsx` (development runner)

---

## 4. What is COMPLETED
* [x] **Configuration**: Environment variables read and validated at startup via Zod in `src/config/env.ts`; `.env.example` maintained; `.env` git-ignored.
* [x] **Data Modeling**: Prisma schema (`prisma/schema.prisma`) defining `User`, `Session`, and `Vehicle` models with UUID primary keys, cascades, indexes, and constraints.
* [x] **Database Client**: Singleton `PrismaClient` configured with `@prisma/adapter-pg` driver adapter in `src/lib/prisma.ts`.
* [x] **Security & Password Hashing**: Slow, salted `argon2id` hashing in `src/lib/password.ts`; timing-attack protection with dummy hash comparison during login; `passwordHash` stripped from all responses.
* [x] **Session Engine**: Cryptographically random 32-byte session tokens; SHA-256 hashing before storing in DB; cookie options with `httpOnly`, `sameSite: "lax"`, `secure` in production.
* [x] **Auth Middleware**: `requireAuth` in `src/middleware/requireAuth.ts` verifying session validity, purging expired sessions on access, and attaching `req.user` and `req.session`.
* [x] **Input Validation**: `validateBody` and `validateParams` middleware in `src/middleware/validate.ts` enforcing Zod schemas and returning structured 400 errors.
* [x] **Central Error Handling**: `errorHandler` in `src/middleware/errorHandler.ts` and `AppError` class in `src/utils/AppError.ts` providing standardized JSON error output: `{ "error": { "message": string, "details"?: unknown } }`.
* [x] **Rate Limiting**: `authRateLimiter` middleware protecting `/signup` and `/login` (10 requests per 15 min window per IP).
* [x] **Auth API Module**: Routes, controller, schemas, and service for `/signup`, `/login`, `/logout`, and `/me`.
* [x] **Vehicle API Module**: Routes, controller, schemas, and service for `POST /api/vehicles`, `GET /api/vehicles`, and `DELETE /api/vehicles/:id` (plate uppercase/character normalization and ownership enforcement).
* [x] **Express Type Augmentation**: `src/types/express.d.ts` extending `Express.Request` with `user` (`AuthenticatedUser`) and `session` (`AuthenticatedSession`).

---

## 5. What was FIXED During the Latest Audit
* [x] **Session Cookie Clearing**: Added `clearSessionCookieOptions()` in `src/modules/auth/session.ts` without `maxAge`, ensuring browsers immediately and reliably remove the cookie on logout and expired-session rejection.
* [x] **Error Handler Security**: Standardized `errorHandler.ts` to return `{ error: { message: "Internal server error" } }` on unhandled 500 errors in both development and production. Server-side logging via `console.error` is preserved, while internal error messages, SQL queries, and stack traces are withheld from clients.
* [x] **User Response Consistency**: Added `createdAt: Date` to `AuthenticatedUser` in `src/types/express.d.ts` and updated the `requireAuth` query to select `createdAt`. User response shape `{ id, email, createdAt }` is now consistent across `/signup`, `/login`, and `/me`.
* [x] **Unsafe Type Assertions Eliminated**: Added Express `Request` type parameters to controller handlers in `src/modules/auth/auth.controller.ts` and `src/modules/vehicle/vehicle.controller.ts`, removing casts (`as SignupInput`, `as LoginInput`, `as CreateVehicleInput`, `as string`).
* [x] **Async Handler Utility**: Created `src/utils/asyncHandler.ts` without `any` and wrapped all asynchronous route handlers in `auth.routes.ts` and `vehicle.routes.ts` to guarantee unhandled rejections reach the central error handler per `CLAUDE.md`.

---

## 6. What has been VERIFIED
* **`npm run typecheck` (`tsc --noEmit`)**: **PASS** (Zero errors, exit code 0)
* **`npm run build` (`tsc`)**: **PASS** (Compilation to `dist/` succeeds, exit code 0)

---

## 7. What is NOT Yet Completed (PENDING)
* [ ] **Database Migration Execution**: Applying initial Prisma migration (`prisma migrate dev`) to create physical PostgreSQL tables.
* [ ] **Database Connection Verification**: Connecting the live API server to a running PostgreSQL database.
* [ ] **End-to-End Manual Testing**: Exercising API endpoints (`/signup`, `/login`, `/logout`, `/me`, vehicle CRUD) via HTTP client / curl against a running database.
* [ ] **Automated Integration Tests**: Optional / deferred to future phase per `CLAUDE.md`.

---

## 8. Out of Scope (DO NOT WORK ON)
* Plate search and public lookup endpoints
* License plate OCR or image recognition
* Owner-to-user messaging or chat systems
* Push, email, or SMS notifications
* Voice calling or masking
* AI integrations or models
* Frontend UI / web / mobile client applications

---

## 9. Current Next Step
**PostgreSQL setup and database connection/testing**:
1. Ensure PostgreSQL is accessible using connection parameters from `.env`.
2. Run Prisma migration to initialize schema tables (`npm run prisma:migrate`).
3. Start the server (`npm run dev`) and test connectivity and route workflows.

---

## 10. Important Architecture Decisions
1. **Server-Side Session Store**: Sessions reside in PostgreSQL with a SHA-256 hashed token (`tokenHash`). Client receives a 32-byte raw token in an `httpOnly`, `sameSite: "lax"`, `secure` cookie (`sessionId`).
2. **Email Privacy & Normalization**: Emails are trimmed and lowercased upon input. Constant-time dummy hash verification prevents timing-based email enumeration on `/login`. Generic error message: "Invalid email or password".
3. **Plate Normalization**: Plates are transformed to uppercase with all whitespace and hyphens removed before validation and storage. Plates are unique platform-wide.
4. **Prisma 7 Driver Adapter**: Utilizes `@prisma/adapter-pg` with `pg.Pool` configuration. Client is generated locally into `src/generated/prisma`.
5. **Layered Modular Structure**: Routes -> Controller (HTTP parsing/cookies) -> Service (business logic & DB) -> Prisma/Utils.

---

## 11. Known Limitations & Pending Issues
* **Session Cleanup**: Stale sessions are purged lazily when an expired cookie is used. Unused, abandoned expired sessions remain in the database until manual cleanup or future background job is introduced.
* **Pending Database Schema Sync**: Database tables have not yet been provisioned with `prisma migrate dev`.
