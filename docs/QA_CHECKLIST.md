# QA Checklist

## Required Checks

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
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

