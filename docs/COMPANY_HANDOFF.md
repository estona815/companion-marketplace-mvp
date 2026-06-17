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

