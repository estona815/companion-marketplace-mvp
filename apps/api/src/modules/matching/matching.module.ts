import {
  Body,
  Controller,
  Get,
  Headers,
  Module,
  Param,
  Post,
} from "@nestjs/common";
import { requireIdempotencyKey } from "../../common/request";
import { MarketplaceService } from "../marketplace/marketplace.service";

@Controller("match-requests")
class MatchingController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get("incoming")
  incoming() {
    return this.marketplace.listMatchRequests("incoming");
  }

  @Get("outgoing")
  outgoing() {
    return this.marketplace.listMatchRequests("outgoing");
  }

  @Post()
  create(
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Body() body: { hostId: string; message40: string },
  ) {
    const key = requireIdempotencyKey(idempotencyKey);
    return this.marketplace.createMatchRequest(key, body);
  }

  @Post(":id/accept")
  accept(@Param("id") id: string) {
    return this.marketplace.acceptMatchRequest(id);
  }

  @Post(":id/reject")
  reject(@Param("id") id: string) {
    return this.marketplace.rejectMatchRequest(id);
  }
}

@Module({
  controllers: [MatchingController],
})
export class MatchingModule {}
