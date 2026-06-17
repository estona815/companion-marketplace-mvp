import { Body, Controller, Headers, Module, Post } from "@nestjs/common";

@Controller("match-requests")
class MatchingController {
  @Post()
  create(@Headers("idempotency-key") idempotencyKey: string, @Body() body: { hostId: string; message40: string }) {
    return {
      id: "match_request_mock",
      hostId: body.hostId,
      message40: body.message40,
      feeCoin: 3,
      status: "sent",
      idempotencyKey
    };
  }
}

@Module({
  controllers: [MatchingController]
})
export class MatchingModule {}

