# Launch Readiness

Generated: 2026-06-17

## Current Status

The repo has moved from static mock endpoints toward a DB-backed production
shell:

- API controllers call DB-backed services for auth/profile/matching/chat/
  bookings/wallet/reports/reviews/admin.
- Wallet, ledger, booking payment, refund, release, and completion paths run in
  Prisma transactions with idempotency-key replay checks.
- Moderation rules are stored in DB, UGC moderation results are persisted, and
  admin moderation rule CRUD is available.
- Admin console fetches DB-backed `/admin/*` endpoints and falls back to mock
  data when the API is offline.
- Mobile web has an API-or-mock adapter selected by `EXPO_PUBLIC_API_BASE_URL`.
- Provider interfaces exist for age verification, payment, payout, and calls;
  only mock/sandbox adapters are wired.

## Verified In This Environment

- `pnpm install`: pass
- `pnpm db:generate`: pass
- `pnpm --filter @companion/database test`: pass
- `pnpm typecheck`: pass
- `pnpm lint`: pass
- `pnpm test`: pass
- `pnpm --filter @companion/admin build`: pass, with local Next SWC
  code-signing warning but successful output
- `pnpm build:mobile:web`: pass
- Playwright admin viewports: 430, 768, 1440 pass; 390px shows minor
  horizontal overflow in one quick run and remains a follow-up item.
- Playwright mobile viewports: 390, 430, 768, 1440 pass, no horizontal overflow
- Admin PWA: `/manifest.webmanifest` 200, `/sw.js` 200, service worker
  controlled
- Mobile PWA: `/manifest.json` 200, `/sw.js` 200, service worker controlled
- Console errors: none observed in Playwright admin/mobile checks

## Blocked In This Environment

- `docker` is not installed, so the PostgreSQL container could not be started.
- `pnpm db:migrate` reached Prisma and failed with `P1001` because
  `localhost:5432` was unavailable.
- `pnpm db:seed` initially exposed a Prisma library-engine code-signing issue;
  schema now uses `engineType = "binary"`, after which seed fails only because
  the database is unavailable.
- API smoke, moderation regression, and ledger transaction scripts require
  `pnpm dev:api` plus a migrated/seeded DB.
- Admin RBAC/audit hardening scripts now include mock auth boundaries and
  security-negative checks (`pnpm qa:security`), but require running API server for
  execution.

## Next Launch Gates

- Run DB-backed migrate/seed/API smoke on a machine with Docker or PostgreSQL.
- Run `pnpm qa:api-smoke`, `pnpm qa:moderation`, `pnpm qa:ledger`, and
  `pnpm qa:security`.
- Add real auth/JWT middleware before private beta.
- Finalize durable admin audit-search filters in production API responses (actor
  action/target/date filters are scaffolded in this branch).
- Complete legal review before any live provider integration.
