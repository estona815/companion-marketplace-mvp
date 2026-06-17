# Safety Policy

This product is adult-only, non-sexual, and public-place only.

Allowed:

- conversation
- calls through approved provider adapters
- dining, hobbies, culture, public events, and public-place activities
- in-app matching, chat, booking, escrow-style internal coin holds, reviews,
  reports, blocks, moderation, and admin review

Blocked or review-routed:

- sexual services or sexual transaction language
- paid physical contact, skinship, kiss, massage, nightlife/second-round hints
- private place, hotel, motel, home, vehicle-only, hidden-location requests
- phone, SNS, messenger, or external contact exchange
- bank transfer, cash, off-platform payment, PayPal, Toss, crypto, token, or
  blockchain payment language
- minor access or under-19 references
- doxxing, threats, harassment, illegal activity, spam

All UGC write paths must call moderation and persist a `ModerationEvent`.
Current DB-backed UGC surfaces include profile edits, match requests, chat
messages, booking location text, reports, and reviews.

Admin actions must write `AdminAuditLog`. Current admin write paths cover
profile approval/rejection, report resolution, booking refund/release, and
moderation rule CRUD. Sensitive admin writes require a human-readable reason or
note, and audit logs include actor role, request id, idempotency key, and
sanitized before/after payloads.

RBAC rule notes:

- Admin API routes are restricted to `admin`, `safety_admin`, or `finance_admin`.
- `ledger refund` and `release escrow` endpoints require `admin` or
  `finance_admin`.
- moderation actions require `admin` or `safety_admin`.

Provider hardening note:

- This branch is explicitly non-live: no real adult verification, calls, payment,
  or payout provider.
