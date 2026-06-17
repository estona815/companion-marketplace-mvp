# QA Report Current

Generated: 2026-06-17

## Automated Checks

- `pnpm format:check`: pass
- `pnpm lint`: pass
- `pnpm typecheck`: pass
- `pnpm test`: pass
- `pnpm --filter @companion/admin build`: pass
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

- Expo dev web returned HTML fallback for `/manifest.json`.
- No `link rel="manifest"` was present in the rendered Expo dev page.
- `navigator.serviceWorker` exists in the browser, but no controller was active.

PWA service worker and production web manifest are not configured in this MVP.
That is acceptable for the current mock development handoff, but must be added
before a PWA release.

## Local Artifact Paths

Temporary artifacts before Drive upload:

- `output/playwright/playwright-qa-report.json`
- `output/playwright/*.png`
- `output/lighthouse/admin-lighthouse.json`
- `output/lighthouse/mobile-lighthouse.json`
