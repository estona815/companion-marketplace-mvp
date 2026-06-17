# Payments And Ledger

## Defaults

- `coin_to_krw = 500`
- `platform_fee_rate = 0.40`
- `nickname_change_fee_coin = 100`
- `min_match_request_fee_coin = 1`
- `lounge_guest_request_fee_coin = 2`
- `lounge_open_chat_fee_coin = 4`
- `party_open_chat_fee_coin = 7`
- `host_review_access_fee_coin = 2`
- `base_hourly_rate_coin = 100`
- `min_booking_hours = 3`
- `short_booking_transport_fee_coin = 20`
- `repeat_nomination_fee_coin = 40`
- `referral_reward_coin = 20`

## Rules

- Server owns every coin change.
- Client balance is display-only.
- Every money-moving command requires an idempotency key.
- Ledger events are append-only.
- Wallet snapshots must reconcile with ledger events.
- Booking payment moves coins from balance to locked escrow.
- Completion releases Host payout and platform fee.
- Dispute keeps escrow locked until admin resolution.
- Refund/release/complete operations run inside DB transactions and guard
  duplicate processing with idempotency keys.
- `GET /admin/ledger/reconciliation` reports wallet/locked-ledger drift for
  admin review.
- Real payment and payout providers are disabled in public MVP.

## Event Types

- `coin_purchase`
- `coin_spend_match_request`
- `coin_spend_booking`
- `coin_gift`
- `escrow_hold`
- `escrow_release`
- `platform_fee`
- `tax_withholding`
- `payout_requested`
- `payout_approved`
- `payout_rejected`
- `refund_requested`
- `refund_approved`
- `refund_rejected`
- `chargeback`
- `admin_adjustment`
