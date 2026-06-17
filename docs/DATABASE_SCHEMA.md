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
- `PayoutAccount`
- `Payout`
- `AdminAuditLog`

Important constraints:

- one wallet per user
- one profile per user
- no negative wallet balances
- unique idempotency key for ledger events
- approved profiles only in discovery
- booking escrow state changes happen server-side only

