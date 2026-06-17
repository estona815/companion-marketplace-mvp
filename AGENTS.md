# Project Instructions

This repository is a public MVP scaffold for an adult-only, non-sexual,
public-place social companionship marketplace.

## Safety Boundary

Do not implement or describe:

- sexual services
- paid physical contact
- private-room or hidden-location matching
- off-platform payment or contact exchange
- minors access
- liability-evasion logic
- crypto trading, token issuance, or blockchain wallet features

Use these product terms:

- Guest
- Host
- Admin
- companion
- public-place activity
- conversation
- call
- booking
- wallet
- internal coin credit

## Development Rules

- Keep real payment, payout, phone, adult verification, and notification providers
  behind adapters.
- Use mock providers in public development.
- Server owns all coin, ledger, booking, and payout state transitions.
- Client wallet balance is display-only.
- Every money-moving endpoint requires an idempotency key.
- Every admin action writes an audit log.
- Every UGC surface has report/block/moderation paths.

## QA Rules

Before release, run:

- format check
- lint/typecheck/test if configured
- accessibility checks for web/admin
- mobile viewport checks at 390px and 430px
- tablet viewport checks at 768px
- desktop admin check
- console error check

