# Trust And Safety

## Moderation Categories

- `contact_exchange`
- `external_payment`
- `sexual_transaction`
- `private_place_request`
- `harassment`
- `hate`
- `threat`
- `doxxing`
- `minor_safety`
- `illegal_activity`
- `spam`

## Severity

- `low`: allow, optionally warn.
- `medium`: hold or ask user to revise.
- `high`: block and create admin review case.
- `critical`: block, restrict account, and create urgent admin case.

## Required Entry Points

- Profile report/block.
- Chat report/block.
- Booking emergency report.
- Review report.
- Community report.
- Party post report.
- Call-end report.

## Risk Actions

- `soft_warning`
- `message_cooldown`
- `match_request_limit`
- `booking_disabled`
- `payout_hold`
- `manual_review`
- `account_suspension`

## User Safety Copy

- 공개된 장소에서만 만남을 진행하세요.
- 외부 현금거래는 보호받을 수 없습니다.
- 성적 요구, 스킨십 강요, 비공개 장소 이동 요구는 즉시 신고하세요.
- 위험하다고 느끼면 즉시 종료하고 관리자에게 신고하세요.

## Current Enforcement

- DB-backed moderation rules are editable through admin rule CRUD.
- UGC moderation events are persisted for profile edits, match requests, chat
  messages, booking location text, reports, and reviews.
- Reports and blocks are stored in DB.
- Admin profile/reports/booking/refund/release/rule actions write audit logs.
