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
moderation rule CRUD.
