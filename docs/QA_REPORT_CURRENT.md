# QA Report Current

Generated: 2026-06-17

## Automated Checks

- `pnpm format:check`: pass
- `pnpm lint`: pass
- `pnpm typecheck`: pass
- `pnpm test`: pass
- `pnpm --filter @companion/admin build`: pass
- `pnpm build:mobile:web`: pass
- `pnpm --filter @companion/mobile exec expo start --web --port 8081 --clear`:
  pass

## API Smoke

- `GET /health`: pass
- `GET /profiles/discover`: pass
- `POST /moderation/check`: pass, blocked contact/payment phrase
- `POST /match-requests`: pass, writes mock match request ledger event
- `POST /bookings/:id/pay`: pass, writes mock escrow hold event
- `GET /admin/dashboard`: pass

## Playwright UI

Viewports checked:

- 390px mobile
- 430px mobile
- 768px tablet
- 1440px desktop

Results:

- Admin: no console errors, no request failures, no unlabeled button-like
  controls.
- Mobile: no console errors, no request failures, no unlabeled button-like
  controls.
- Mobile flow reached review submitted state:
  Trust Swipe -> detail -> match request -> chat moderation -> booking ->
  Guest check-in -> Host check-in -> completion -> review.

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

## Local Artifact Paths

Temporary artifacts before Drive upload:

- `output/playwright/playwright-qa-report.json`
- `output/playwright/*.png`
- `output/lighthouse/admin-lighthouse.json`
- `output/lighthouse/mobile-lighthouse.json`
