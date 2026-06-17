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
import {
  createMockLedgerEvent,
  mockChatRooms,
  mockHosts,
  mockMatchRequests,
} from "@companion/shared";
import { ModerationModule } from "../moderation/moderation.module";
import { ModerationService } from "../moderation/moderation.service";

function requireIdempotencyKey(idempotencyKey?: string) {
  if (!idempotencyKey) {
    throw new BadRequestException("Idempotency-Key header is required.");
  }
  return idempotencyKey;
}

@Controller("match-requests")
class MatchingController {
  constructor(private readonly moderation: ModerationService) {}

  @Get("incoming")
  incoming() {
    return {
      data: mockMatchRequests.filter((request) => request.status === "sent"),
      role: "host",
    };
  }

  @Get("outgoing")
  outgoing() {
    return {
      data: mockMatchRequests,
      role: "guest",
    };
  }

  @Post()
  create(
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Body() body: { hostId: string; message40: string },
  ) {
    const key = requireIdempotencyKey(idempotencyKey);
    const moderation = this.moderation.moderateContent(body.message40 ?? "");
    const host =
      mockHosts.find(
        (item) => item.id === body.hostId || item.userId === body.hostId,
      ) ?? mockHosts[0];

    if ((body.message40 ?? "").trim().length > 40) {
      throw new BadRequestException(
        "message40 must be 40 characters or fewer.",
      );
    }

    if (!moderation.allow) {
      return {
        id: "match_request_blocked_mock",
        hostId: host.userId,
        hostNickname: host.nickname,
        status: "blocked_by_moderation",
        moderation,
        ledgerEvent: null,
      };
    }

    return {
      id: "match_request_mock",
      hostId: host.userId,
      hostNickname: host.nickname,
      message40: moderation.sanitizedContent,
      feeCoin: host.matchRequestFeeCoin,
      status: "sent",
      moderation,
      ledgerEvent: createMockLedgerEvent({
        eventType: "coin_spend_match_request",
        amountCoin: -host.matchRequestFeeCoin,
        idempotencyKey: key,
        description: "Match request anti-spam fee",
      }),
    };
  }

  @Post(":id/accept")
  accept(@Param("id") id: string) {
    return {
      id,
      status: "accepted",
      chatRoom: mockChatRooms[0],
      adminAuditRequired: false,
    };
  }

  @Post(":id/reject")
  reject(@Param("id") id: string) {
    return {
      id,
      status: "rejected",
      chatRoom: null,
    };
  }
}

@Module({
  imports: [ModerationModule],
  controllers: [MatchingController],
})
export class MatchingModule {}
