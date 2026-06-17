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

@Controller("chat")
class ChatController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get("rooms")
  rooms() {
    return this.marketplace.listChatRooms();
  }

  @Get("rooms/:id/messages")
  messages(@Param("id") id: string) {
    return this.marketplace.listMessages(id);
  }

  @Post("rooms/:id/messages")
  message(@Param("id") id: string, @Body() body: { content: string }) {
    return this.marketplace.createChatMessage(id, body);
  }

  @Post("rooms/:id/gift")
  gift(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Body() body: { amountCoin?: number },
  ) {
    return this.marketplace.giftChatRoom(
      id,
      requireIdempotencyKey(idempotencyKey),
      body,
    );
  }

  @Post("rooms/:id/report")
  report(
    @Param("id") id: string,
    @Body() body: { category?: string; content?: string },
  ) {
    return this.marketplace.reportChatRoom(id, body);
  }

  @Post("rooms/:id/block")
  block(@Param("id") id: string) {
    return this.marketplace.blockChatRoom(id);
  }
}

@Module({
  controllers: [ChatController],
})
export class ChatModule {}
