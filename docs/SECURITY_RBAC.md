# Security and RBAC (Shell)

Created: 2026-06-17

## Auth model (mock shell)

The API uses a mock-session auth shell for this repo branch. Real JWT or external
identity provider is intentionally disabled.

Client-sent headers:

- `x-mock-role`: `guest | host | both | admin | safety_admin | finance_admin`
- `x-mock-user-id`: arbitrary stable user id
- `x-request-id`: request trace id
- `x-mock-session` (optional): JSON string. Example:
  `{"role":"admin","userId":"user_admin_001"}`

If no auth header is provided, requests are treated as unauthorized except for
`/health` and public auth routes.

## Role boundaries

- `guest`, `host`, `both` are non-admin shell roles.
- `admin`, `safety_admin`, `finance_admin` are admin-family roles.
- Any request with `admin` role can access endpoints requiring admin-family roles.

## Endpoint guard intent (current)

- `/admin/*` routes are guarded with admin-family role boundary.
- Moderation review actions are restricted to `admin`/`safety_admin`.
- Refund/release escrow routes are restricted to `admin`/`finance_admin`.
- Public routes: `/auth/*`, `/health`.

## Audit context contract

Admin actions can include optional query body context and are recorded in
`AdminAuditLog`:

- `adminId` (actor)
- `actorRole`
- `requestId`
- `idempotencyKey`

`adminId` is inferred from mock headers and defaulted to seeded fixture admins if
`x-mock-user-id` is omitted.

## QA surface

- `pnpm qa:api-smoke`: smoke suite with default mock headers
- `pnpm qa:moderation`: moderation regression with mock headers
- `pnpm qa:ledger`: ledger flow idempotency/replay checks
- `pnpm qa:security`: RBAC negative/positive checks
