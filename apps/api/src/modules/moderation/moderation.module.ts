import { Body, Controller, Module, Post } from "@nestjs/common";
import { ModerationService } from "./moderation.service";

@Controller("moderation")
class ModerationController {
  constructor(private readonly moderation: ModerationService) {}

  @Post("check")
  check(@Body() body: { content: string }) {
    return this.moderation.moderateContent(body.content ?? "");
  }
}

@Module({
  controllers: [ModerationController],
  providers: [ModerationService],
  exports: [ModerationService]
})
export class ModerationModule {}

