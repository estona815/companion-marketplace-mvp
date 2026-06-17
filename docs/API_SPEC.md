# API Spec

Protected endpoints require mock-session headers in this branch (not JWT yet).
All money-moving endpoints require `Idempotency-Key`.
Use one of:

- `x-mock-role`: `guest | host | both | admin | safety_admin | finance_admin`
- `x-mock-user-id`
- `x-request-id`
- `x-mock-session` JSON payload `{\"role\": \"admin\", \"userId\": \"...\"}`

Public MVP note: no JWT middleware, no live auth provider. Protected endpoints
without explicit mock auth headers return 401, role mismatches return 403, and
failed authz responses use
`{ error: { code, status, message }, request: { requestId, path } }`.

Public MVP note: the current Nest app uses Prisma-backed persistence for the
mock flow and mock provider responses. JWT enforcement, real payment capture,
real payout, real age verification, and real call providers are intentionally
not enabled.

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
- `POST /admin/profile-reviews/:id/reject` (`reason` required)
- `GET /admin/reports`
- `POST /admin/reports/:id/resolve` (`note` required)
- `GET /admin/bookings`
- `POST /admin/bookings/:id/refund` (`reason` required,
  `Idempotency-Key` required)
- `POST /admin/bookings/:id/release-escrow` (`reason` required,
  `Idempotency-Key` required)
- `GET /admin/ledger`
- `GET /admin/ledger/reconciliation`
- `GET /admin/payouts`
- `GET /admin/moderation-rules`
- `POST /admin/moderation-rules` (`reason` required)
- `PATCH /admin/moderation-rules/:id` (`reason` required)
- `DELETE /admin/moderation-rules/:id` (`reason` required)
- `GET /admin/audit-logs?actorId=...&actorRole=...&action=...&targetType=...&targetId=...&from=2026-06-17&to=2026-06-18&limit=200`

## Moderation

- `GET /moderation/rules`
- `POST /moderation/check`

The moderation engine reads DB rules, blocks or routes to review for contact
exchange, external payment, sexual transaction, private-place request, minor
safety, illegal-activity, and harassment phrases, and records moderation events.
