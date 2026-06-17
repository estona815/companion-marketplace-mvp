import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Module,
  Post,
} from "@nestjs/common";
import {
  createMockLedgerEvent,
  mockLedgerEvents,
  mockWallet,
} from "@companion/shared";

@Controller()
class WalletController {
  @Get("wallet")
  wallet() {
    return {
      ...mockWallet,
      paymentProvider: "mock_payment_provider",
      productionPaymentsEnabled: false,
    };
  }

  @Get("ledger")
  ledger() {
    return {
      data: mockLedgerEvents,
      appendOnly: true,
      serverAuthoritative: true,
    };
  }

  @Post("coins/purchase")
  purchase(
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Body() body: { packageCoin: number },
  ) {
    if (!idempotencyKey) {
      throw new BadRequestException("Idempotency-Key header is required.");
    }

    return {
      provider: "mock_payment_provider",
      productionPaymentsEnabled: false,
      idempotencyKey,
      amountCoin: body.packageCoin,
      status: "sandbox_only",
      ledgerEvent: createMockLedgerEvent({
        eventType: "coin_purchase",
        amountCoin: body.packageCoin,
        idempotencyKey,
        description: "Mock coin purchase; no real payment captured",
      }),
    };
  }
}

@Module({
  controllers: [WalletController],
})
export class WalletModule {}
