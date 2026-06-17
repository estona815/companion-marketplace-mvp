# Company Handoff

This repo is meant to be cloned on a company computer and developed in small
branches.

## Clone

```bash
git clone https://github.com/estona815/companion-marketplace-mvp.git
cd companion-marketplace-mvp
cp .env.example .env
pnpm install
```

If `pnpm` is not available:

```bash
corepack enable pnpm
corepack prepare pnpm@9.15.9 --activate
```

## Run Local Services

```bash
docker compose up -d
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

## Start Apps

```bash
pnpm dev:api
pnpm dev:admin
pnpm dev:mobile
```

Expected local entry points:

- API health: `http://localhost:4000/health`
- Admin console: `http://localhost:3001`
- Expo mobile: QR/native/web options printed by Expo CLI

## Implemented MVP Flow

- Mobile: onboarding, mock adult check, role/profile/photo review state, Trust
  Swipe discovery, Host detail, 40-character match request, moderated chat,
  report/block paths, wallet/ledger, escrow booking, mutual check-in,
  completion, and review submission.
- API: mock auth, profiles, matching, chat, bookings, wallet, moderation,
  reports, reviews, admin dashboard, profile review, reports, bookings, ledger,
  payouts, moderation rules, and audit logs.
- Admin: dashboard plus profile review, reports, bookings, ledger, payouts,
  moderation rules, and audit log views.
- Database: Prisma schema plus seed data for Guest, Host, Admin, wallet, ledger,
  match request, chat room, booking, report, review, payout, moderation rules,
  and audit log.
- API persistence: controllers now use Prisma-backed services for the core
  mock flow. Money-moving endpoints require `Idempotency-Key` and use DB
  transactions for wallet, ledger, booking, refund, release, payout-pending, and
  audit-log changes.
- Admin/mobile: admin reads DB-backed `/admin/*` endpoints with mock admin
  headers and mock fallback; mobile uses `EXPO_PUBLIC_API_BASE_URL` with mock
  guest headers when set and falls back to the mock adapter.
- Security shell: protected endpoints require explicit mock auth headers,
  admin-family routes have role guards, sensitive admin writes require a
  reason/note, and admin audit logs include actor role, request id, idempotency
  key, and sanitized before/after payloads.
- Ledger/reconciliation: booking refund/release/complete paths use
  server-side transactions and reconciliation accounts for booking terminal
  states plus release/refund events before flagging locked coin drift.
- PWA: Expo web and Next admin include manifests, SVG/PNG app icons, and
  minimal pass-through service workers. The service workers claim clients for
  installability checks but do not precache marketplace code.

## Mock Provider Boundary

These are intentionally not production integrations in this repo:

- `mock_age_verification`
- `mock-phone-verification`
- `mock_payment_provider`
- `mock_internal_wallet`
- `mock_payout_provider`
- `mock-object-storage`

Coins are internal prepaid credits only. They are not blockchain, crypto, token,
or external wallet assets.

## QA Before Handoff

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm qa:api-smoke
pnpm qa:moderation
pnpm qa:ledger
pnpm qa:security
pnpm --filter @companion/admin build
pnpm build:mobile:web
```

Run the `qa:*` scripts after `docker compose up -d`, `pnpm db:migrate`,
`pnpm db:seed`, and `pnpm dev:api`. Also verify API health and the
admin/mobile UI with Playwright at 390px, 430px, 768px, and desktop widths
before release. For PWA QA, confirm `/manifest.json` on Expo web,
`/manifest.webmanifest` on admin, active service worker registration on both
local origins, no console errors/request failures, and no horizontal overflow.

## Google Drive Handoff

Store generated QA reports, screenshots, build logs, and release notes in the
Google Drive folder:

```text
companion-marketplace-mvp-handoff/
  qa/
  screenshots/
  build-logs/
  handoff-docs/
```

Do not keep large screenshots, logs, reports, zips, or build artifacts in the
repo. Keep local files limited to source, dependency install output, and active
development files.

## First Useful Branches

```bash
git checkout -b feature/trust-swipe-home
git checkout -b feature/wallet-ledger
git checkout -b feature/booking-escrow
git checkout -b feature/moderation-engine
git checkout -b feature/admin-review-queue
```

## Public Repo Rules

- Do not commit secrets.
- Do not commit real user data.
- Do not commit real payment credentials.
- Do not enable live payout or live adult verification in public branches.
- Keep all risky integrations behind mockable provider adapters.
