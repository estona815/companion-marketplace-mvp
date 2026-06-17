# Database Schema

Prisma schema lives in `packages/database/prisma/schema.prisma`.

Core models:

- `User`
- `Profile`
- `ProfileTag`
- `ProfilePhoto`
- `CoinWallet`
- `LedgerEvent`
- `Payment`
- `MatchRequest`
- `ChatRoom`
- `Message`
- `Booking`
- `BookingCheckin`
- `BookingExtension`
- `Review`
- `Report`
- `ModerationRule`
- `ModerationEvent`
- `UserBlock`
- `PayoutAccount`
- `Payout`
- `AdminAuditLog`

Important constraints:

- one wallet per user
- one profile per user
- no negative wallet balances
- unique idempotency key for ledger events
- ledger event balance/locked snapshots for reconciliation
- moderation events persisted for UGC checks
- unique user block pairs
- approved profiles only in discovery
- booking escrow state changes happen server-side only
- admin audit logs include actor role, request id, idempotency key, sanitized
  before/after payloads, and filter indexes for actor, action, target, request,
  and idempotency lookups

## Seed Data

`packages/database/prisma/seed.ts` creates a public-MVP mock dataset:

- Admin, Guest, and Host users.
- Guest pending profile with 3 uploaded photos.
- Approved Host profile with tags and 3 photos.
- Internal coin wallet, coin purchase, match request fee, and booking escrow
  ledger events.
- Accepted match request, chat room, public-place booking, one check-in, report,
  review, payout request, moderation rules, and admin audit log.
- Platform internal account for platform-fee ledger events.

All generated provider references are mock-only.
