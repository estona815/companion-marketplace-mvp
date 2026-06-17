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

## Quick Start

```bash
cp .env.example .env
pnpm install
pnpm dev
```

Useful commands:

```bash
pnpm dev:mobile
pnpm dev:api
pnpm dev:admin
pnpm lint
pnpm typecheck
pnpm test
```

## Company Handoff

Clone and start on another computer:

```bash
git clone https://github.com/estona815/companion-marketplace-mvp.git
cd companion-marketplace-mvp
cp .env.example .env
pnpm install
pnpm dev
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
- [GitHub Workflow](docs/GITHUB_WORKFLOW.md)
- [Company Handoff](docs/COMPANY_HANDOFF.md)

## Launch Warning

Production launch requires legal, tax, labor, privacy, adult-verification,
consumer-refund, app-store, payment, payout, and electronic prepaid-value review.
All real payment, payout, and identity provider integrations are intentionally
mocked in this public MVP.

