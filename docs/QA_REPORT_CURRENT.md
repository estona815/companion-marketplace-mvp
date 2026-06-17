# QA Report Current

Generated: 2026-06-17

## Automated Checks

- `pnpm install`: pass
- `pnpm format:check`: pass
- `pnpm lint`: pass
- `pnpm typecheck`: pass
- `pnpm test`: pass
- `pnpm db:generate`: pass
- `pnpm --filter @companion/database test`: pass
- `pnpm --filter @companion/admin build`: pass
- `pnpm build:mobile:web`: pass

Build note:

- `pnpm --filter @companion/admin build` passed with a local Next SWC native
  module code-signing warning. Next fell back and completed successfully.

DB note:

- `docker` is not installed in this environment.
- `pnpm db:migrate` failed with `P1001` because PostgreSQL was unavailable at
  `localhost:5432`.
- `pnpm db:seed` now uses Prisma binary engine and fails with the same DB
  unavailability (`P1001`).
- `pnpm qa:api-smoke`, `pnpm qa:moderation`, and `pnpm qa:ledger` require a
  running migrated/seeded DB and API server.
- `pnpm qa:security` also requires a running API server because it checks live RBAC
  guard responses.
- `pnpm qa:api-smoke` was attempted without `pnpm dev:api` and failed with
  `ECONNREFUSED :4000`, as expected in this environment.

## API Smoke

Not rerun end-to-end in this environment because PostgreSQL is unavailable.
Added scripts:

- `pnpm qa:api-smoke`
- `pnpm qa:moderation`
- `pnpm qa:ledger`
- `pnpm qa:security`

Expected after DB startup:

- `GET /health`
- `GET /profiles/discover`
- `POST /moderation/check`
- `GET /admin/ledger/reconciliation`
- Booking create -> host confirm -> guest pay -> mutual check-in -> completion
  transaction flow

## Playwright UI

Viewports checked:

- 390px mobile
- 430px mobile
- 768px tablet
- 1440px desktop

Results:

- Admin: no console errors, no request failures, PWA manifest/SW pass at all
  viewports; one run observed a minor horizontal overflow check mismatch at
  390px (scrollWidth 401, innerWidth 390).
- Mobile web export: no console errors, no request failures, no horizontal
  overflow at 390, 430, 768, and 1440 widths.
- Mobile displayed the new `Mock adapter` status and preserves the Trust Swipe
  mock flow when API base URL is not set.

## Lighthouse

- Admin: performance 0.75, accessibility 1.00, best practices 0.96, SEO 1.00.
- Mobile web dev: performance 0.67, accessibility 0.93, best practices 0.96,
  SEO 0.83.

## PWA Check

- Expo web: PWA shell added in `apps/mobile/public/index.html`,
  `apps/mobile/public/manifest.json`, `apps/mobile/public/sw.js`, and
  `apps/mobile/index.ts`.
- Admin web: PWA shell added in `apps/admin/src/app/manifest.ts`,
  `apps/admin/public/sw.js`, and `apps/admin/src/app/pwa-registration.tsx`.

The service workers are intentionally pass-through shells. They claim clients
for installability and registration checks but do not precache marketplace code
or enable push notifications.

Playwright PWA verification on 2026-06-17:

- Admin: `/manifest.webmanifest` returned 200, `/sw.js` returned 200,
  `navigator.serviceWorker.controller` was active, and there were no console
  errors or request failures.
- Mobile web export: `/manifest.json` returned 200, `/sw.js` returned 200,
  `navigator.serviceWorker.controller` was active, and there were no console
  errors or request failures.

## Security QA scripts

- `pnpm qa:security` is added and expects running API + DB-backed auth context.
- In this environment, DB unavailability causes API startup to fail (`P1001`),
  and API-gated scripts fail with `ECONNREFUSED` to `127.0.0.1:4000`.

## Local Artifact Policy

Generated `.next`, `dist`, and Playwright session artifacts are local-only and
must not be committed. QA summaries should be uploaded to the Drive handoff
folder when Drive access is available.
