import { Body, Controller, Get, Headers, Module, Post } from "@nestjs/common";

@Controller()
class WalletController {
  @Get("wallet")
  wallet() {
    return {
      balanceCoin: 620,
      lockedCoin: 300,
      coinToKrw: 500
    };
  }

  @Get("ledger")
  ledger() {
    return {
      data: [
        {
          id: "ledger_001",
          eventType: "coin_purchase",
          amountCoin: 500,
          status: "posted"
        },
        {
          id: "ledger_002",
          eventType: "escrow_hold",
          amountCoin: -300,
          status: "posted"
        }
      ]
    };
  }

  @Post("coins/purchase")
  purchase(@Headers("idempotency-key") idempotencyKey: string, @Body() body: { packageCoin: number }) {
    return {
      provider: "mock",
      idempotencyKey,
      amountCoin: body.packageCoin,
      status: "sandbox_only"
    };
  }
}

@Module({
  controllers: [WalletController]
})
export class WalletModule {}

