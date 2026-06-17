import { Body, Controller, Get, Headers, Module, Post } from "@nestjs/common";
import { requireIdempotencyKey } from "../../common/request";
import { MarketplaceService } from "../marketplace/marketplace.service";

@Controller()
class WalletController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get("wallet")
  wallet() {
    return this.marketplace.wallet();
  }

  @Get("ledger")
  ledger() {
    return this.marketplace.ledger();
  }

  @Post("coins/purchase")
  purchase(
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Body() body: { packageCoin: number },
  ) {
    return this.marketplace.purchaseCoins(
      requireIdempotencyKey(idempotencyKey),
      body,
    );
  }
}

@Module({
  controllers: [WalletController],
})
export class WalletModule {}
