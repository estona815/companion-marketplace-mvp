# Provider Adapters

Production live providers are intentionally disabled in this public MVP.

Implemented interfaces live in
`apps/api/src/providers/provider-adapters.ts`:

- `AgeVerificationProvider`
- `PaymentProvider`
- `PayoutProvider`
- `CallProvider`

Runtime boundary:

- `apps/api/src/common/env.ts` enforces `MOCK_PAYMENTS`, `MOCK_PAYOUTS`,
  `MOCK_AGE_VERIFICATION`, and `MOCK_CALLS` must remain true.

Current adapters:

- `mock_age_verification`
- `mock_payment_provider`
- `mock_payout_provider`
- `mock_call_provider`
- `mock_internal_wallet`
- `mock-object-storage`

Runtime env guards in `apps/api/src/common/env.ts` require
`MOCK_PAYMENTS`, `MOCK_PAYOUTS`, `MOCK_AGE_VERIFICATION`, and `MOCK_CALLS` to
remain true. Starting the public MVP API with live-provider flags enabled throws
before serving requests.

Coins are internal prepaid credits only. No blockchain, token, crypto trading,
external wallet, live capture, live payout, live adult verification, or live call
provider is connected.

Any environment override that enables non-mock providers is blocked during bootstrap
in this branch (`assertMockProviderBoundary`) to keep QA and launch-prep scope
explicitly sandbox-only.
