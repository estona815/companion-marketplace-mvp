# API Spec

All protected endpoints require JWT. All money-moving endpoints require
`Idempotency-Key`.

Public MVP note: the current Nest app returns mock data and mock provider
responses. JWT enforcement, real payment capture, real payout, real age
verification, and real call providers are intentionally not enabled.

## Auth

- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/verify-phone`
- `POST /auth/age-gate`
- `POST /auth/refresh`
- `POST /auth/logout`

## Profiles

- `GET /profiles/me`
- `PATCH /profiles/me`
- `POST /profiles/photos`
- `DELETE /profiles/photos/:id`
- `POST /profiles/submit-review`
- `GET /profiles/discover`
- `GET /profiles/:id`
- `POST /profiles/:id/block`
- `POST /profiles/:id/report`

## Matching And Chat

- `POST /match-requests`
- `GET /match-requests/incoming`
- `GET /match-requests/outgoing`
- `POST /match-requests/:id/accept`
- `POST /match-requests/:id/reject`
- `GET /chat/rooms`
- `GET /chat/rooms/:id/messages`
- `POST /chat/rooms/:id/messages`
- `POST /chat/rooms/:id/gift`
- `POST /chat/rooms/:id/report`
- `POST /chat/rooms/:id/block`

## Bookings

- `POST /bookings`
- `GET /bookings`
- `GET /bookings/:id`
- `POST /bookings/:id/confirm-host`
- `POST /bookings/:id/pay`
- `POST /bookings/:id/checkin`
- `POST /bookings/:id/request-extension`
- `POST /bookings/:id/respond-extension`
- `POST /bookings/:id/complete`
- `POST /bookings/:id/cancel`
- `POST /bookings/:id/dispute`

## Wallet

- `GET /wallet`
- `POST /coins/purchase`
- `GET /ledger`

## Admin

- `GET /admin/dashboard`
- `GET /admin/users`
- `GET /admin/profile-reviews`
- `POST /admin/profile-reviews/:id/approve`
- `POST /admin/profile-reviews/:id/reject`
- `GET /admin/reports`
- `POST /admin/reports/:id/resolve`
- `GET /admin/bookings`
- `POST /admin/bookings/:id/refund`
- `POST /admin/bookings/:id/release-escrow`
- `GET /admin/ledger`
- `GET /admin/payouts`
- `GET /admin/moderation-rules`
- `GET /admin/audit-logs`

## Moderation

- `GET /moderation/rules`
- `POST /moderation/check`

The mock moderation engine blocks or routes to review for contact exchange,
external payment, sexual transaction, private-place request, minor safety, and
illegal-activity phrases.
