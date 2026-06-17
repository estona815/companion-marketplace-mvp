# Companion Marketplace MVP

Adult-only, safety-first social companionship marketplace MVP.

This project is a public development scaffold for a non-sexual public-place
companion platform. It supports product planning, mobile UX, API architecture,
admin operations, wallet ledger design, and trust-and-safety workflows.

## Product Boundary

Allowed:

- Adult-only public-place companionship.
- Conversation, calls, dining, hobbies, culture, events, and public activities.
- In-app matching, chat, scheduling, escrow-style coin holds, reviews, reports,
  moderation, and admin operations.

Not allowed:

- Sexual services.
- Paid physical contact or skinship options.
- Private-room, hotel, home, vehicle-only, or hidden-location arrangements.
- Off-platform cash, bank transfer, crypto, SNS, messenger, or phone exchange.
- Minor access, coercion, harassment, doxxing, threats, or illegal activity.

The word "coin" means internal prepaid credits only. This project does not
implement blockchain, crypto trading, token issuance, or external wallets.

## Stack

- Mobile: Expo React Native
- API: NestJS
- Admin: Next.js
- Database: PostgreSQL + Prisma
- Cache/jobs: Redis-ready architecture
- Package manager: pnpm workspaces

## Current MVP Status

Implemented in this branch:

- Expo mobile mock flow from Trust Swipe discovery to profile detail, match
  request, moderated chat, booking escrow, mutual check-in, completion, review,
  onboarding, and wallet/ledger.
- Nest API mock endpoints for auth, profiles, matching, chat, bookings, wallet,
  moderation, reports, reviews, and admin operations.
- Next admin console for dashboard, profile review, reports, bookings, ledger,
  payouts, moderation rules, and audit logs.
- Prisma schema and seed data for the same mock flow.
- PWA shell metadata for Expo web and Next admin: manifests, app icons, and
  pass-through service workers that avoid persistent app-code caching.
- DB-backed API services for profiles, matching, chat, bookings, wallet,
  reports, reviews, moderation rules, ledger, payouts, and admin audit logs.
- Transactional wallet/ledger/booking state changes with idempotency-key replay
  protection for money-moving endpoints.
- Mock auth/RBAC shell for protected endpoints, with admin-family role guards,
  structured error responses, request ids, audit context, and required admin
  reasons for sensitive write actions.
- Ledger reconciliation that checks booking terminal states and related
  release/refund events before flagging locked-coin drift.
- Admin and mobile app API-adapter structure with mock fallback when local API
  or DB is unavailable. The admin adapter uses mock admin headers; the mobile
  adapter uses mock guest headers.

Production integrations are intentionally disabled. Payment, payout, adult
verification, phone, call, and storage behavior is represented by mock providers
or adapters only.

## Quick Start

```bash
cp .env.example .env
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev:api
pnpm dev:admin
pnpm dev:mobile
```

Useful commands:

```bash
pnpm format:check
pnpm dev:mobile
pnpm dev:api
pnpm dev:admin
pnpm build:mobile:web
pnpm lint
pnpm typecheck
pnpm test
pnpm qa:api-smoke
pnpm qa:moderation
pnpm qa:ledger
pnpm qa:security
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

Default local URLs:

- API health: `http://localhost:4000/health`
- Admin: `http://localhost:3001`
- Expo mobile: shown by `pnpm dev:mobile`

## Company Handoff

Clone and start on another computer:

```bash
git clone https://github.com/estona815/companion-marketplace-mvp.git
cd companion-marketplace-mvp
cp .env.example .env
pnpm install
pnpm dev:api
pnpm dev:admin
pnpm dev:mobile
```

First feature branch:

```bash
git checkout -b feature/trust-swipe-home
pnpm dev:mobile
```

## Docs

- [Product Spec](docs/PRODUCT_SPEC.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Trust And Safety](docs/TRUST_AND_SAFETY.md)
- [Payments And Ledger](docs/PAYMENTS_LEDGER.md)
- [API Spec](docs/API_SPEC.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [QA Checklist](docs/QA_CHECKLIST.md)
- [Launch Readiness](docs/LAUNCH_READINESS.md)
- [Provider Adapters](docs/PROVIDER_ADAPTERS.md)
- [Safety Policy](docs/SAFETY_POLICY.md)
- [Security and RBAC](docs/SECURITY_RBAC.md)
- [Legal Review Required](docs/LEGAL_REVIEW_REQUIRED.md)
- [GitHub Workflow](docs/GITHUB_WORKFLOW.md)
- [Company Handoff](docs/COMPANY_HANDOFF.md)

## Launch Warning

Production launch requires legal, tax, labor, privacy, adult-verification,
consumer-refund, app-store, payment, payout, and electronic prepaid-value review.
All real payment, payout, and identity provider integrations are intentionally
mocked in this public MVP.
