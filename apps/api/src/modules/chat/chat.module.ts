import { Body, Controller, Module, Post } from "@nestjs/common";
import { ModerationService } from "../moderation/moderation.service";

@Controller("chat")
class ChatController {
  constructor(private readonly moderation: ModerationService) {}

  @Post("rooms/:id/messages")
  message(@Body() body: { content: string }) {
    const result = this.moderation.moderateContent(body.content ?? "");
    return {
      moderation: result,
      message: result.allow
        ? { id: "message_mock", status: "sent", content: result.sanitizedContent }
        : { id: "message_blocked", status: "blocked_by_moderation" }
    };
  }
}

@Module({
  controllers: [ChatController]
})
export class ChatModule {}

