import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Module,
  Param,
  Post,
} from "@nestjs/common";
import { createMockLedgerEvent, mockChatRooms } from "@companion/shared";
import { ModerationModule } from "../moderation/moderation.module";
import { ModerationService } from "../moderation/moderation.service";

@Controller("chat")
class ChatController {
  constructor(private readonly moderation: ModerationService) {}

  @Get("rooms")
  rooms() {
    return {
      data: mockChatRooms,
      policy: "chat opens only after accepted match",
    };
  }

  @Get("rooms/:id/messages")
  messages(@Param("id") id: string) {
    const room =
      mockChatRooms.find((item) => item.id === id) ?? mockChatRooms[0];
    return {
      roomId: room.id,
      data: room.messages,
    };
  }

  @Post("rooms/:id/messages")
  message(@Param("id") id: string, @Body() body: { content: string }) {
    const result = this.moderation.moderateContent(body.content ?? "");
    return {
      roomId: id,
      moderation: result,
      message: result.allow
        ? {
            id: "message_mock",
            moderationStatus: "allowed",
            status: "sent",
            content: result.sanitizedContent,
          }
        : {
            id: "message_blocked",
            moderationStatus: result.adminReviewRequired
              ? "pending_review"
              : "blocked",
            status: "blocked_by_moderation",
            content: null,
          },
    };
  }

  @Post("rooms/:id/gift")
  gift(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Body() body: { amountCoin?: number },
  ) {
    if (!idempotencyKey) {
      throw new BadRequestException("Idempotency-Key header is required.");
    }

    const amountCoin = Math.max(1, body.amountCoin ?? 1);
    return {
      roomId: id,
      status: "gift_recorded_mock",
      provider: "mock_internal_wallet",
      ledgerEvent: createMockLedgerEvent({
        eventType: "coin_gift",
        amountCoin: -amountCoin,
        idempotencyKey,
        description: "Mock in-app coin gift",
      }),
    };
  }

  @Post("rooms/:id/report")
  report(
    @Param("id") id: string,
    @Body() body: { category?: string; content?: string },
  ) {
    return {
      id: "report_chat_mock",
      targetType: "chat",
      targetId: id,
      category: body.category ?? "harassment",
      content: body.content ?? "",
      status: "open",
    };
  }

  @Post("rooms/:id/block")
  block(@Param("id") id: string) {
    return {
      roomId: id,
      status: "blocked",
      furtherMessagesDisabled: true,
    };
  }
}

@Module({
  imports: [ModerationModule],
  controllers: [ChatController],
})
export class ChatModule {}
