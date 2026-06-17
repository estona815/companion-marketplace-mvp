# Architecture

## System Shape

- `apps/mobile`: Expo React Native user app.
- `apps/api`: NestJS backend.
- `apps/admin`: Next.js admin console.
- `packages/shared`: shared enums, DTOs, pricing, moderation, and state machines.
- `packages/database`: Prisma schema, migrations, and seed data.

## Data Flow

1. Mobile authenticates through API.
2. API enforces adult gate and role authorization.
3. Profile/photo submissions enter admin review.
4. Discovery returns approved Host profiles only.
5. Match request charges a platform anti-spam coin fee.
6. Match acceptance creates a chat room.
7. Booking payment creates a ledger escrow hold.
8. Mutual check-in activates the booking.
9. Completion releases or disputes escrow.
10. Admin console reviews risky content, reports, disputes, and payouts.

## Provider Adapters

Production integrations must stay behind interfaces:

- `PaymentProvider`
- `PayoutProvider`
- `AgeVerificationProvider`
- `PhoneVerificationProvider`
- `NotificationProvider`
- `RtcProvider`
- `ObjectStorageProvider`

Public MVP uses mock providers only.

