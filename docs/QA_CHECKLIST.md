# QA Checklist

## Required Checks

- `pnpm format:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm qa:api-smoke`
- `pnpm qa:moderation`
- `pnpm qa:ledger`
- `pnpm --filter @companion/admin build`
- API health check
- Prisma schema validation
- Admin page load
- Expo route smoke

## Viewports

- 390px mobile
- 430px mobile
- 768px tablet
- desktop admin

## Safety Scenarios

- Adult gate blocks restricted flows.
- Pending profiles do not appear in discovery.
- Match request fee writes ledger event.
- Contact/SNS/payment/sexual/private-place content is blocked.
- Booking escrow moves balance to locked coins.
- One-sided check-in does not activate booking.
- Extension requires both consent and payment.
- Reports appear in admin queue.
- Admin action writes audit log.
- Admin moderation rule create/update/disable writes audit log.
- Ledger reconciliation endpoint reports wallet locked-balance drift.
- Payment, payout, adult verification, phone, call, and object storage providers
  remain mock-only.
- Coin copy remains internal prepaid credit copy and never crypto/token copy.

## Manual Flow Smoke

Mobile:

1. Trust Swipe home opens.
2. Open Host profile detail.
3. Send a valid 40-character-or-fewer match request.
4. Enter a blocked chat phrase such as `카톡으로 계좌 보내면 되나요`.
5. Create booking, pay escrow, check in as Guest, check in as Host.
6. Complete booking and submit review.

Admin:

1. Load dashboard.
2. Confirm profile review, reports, bookings, ledger, payouts, moderation rules,
   and audit logs are visible.
3. Confirm mock provider warning is visible.
