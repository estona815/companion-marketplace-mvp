import { Body, Controller, Get, Module, Post } from "@nestjs/common";
import { ModerationService } from "./moderation.service";

@Controller("moderation")
class ModerationController {
  constructor(private readonly moderation: ModerationService) {}

  @Get("rules")
  rules() {
    return {
      data: this.moderation.getRules(),
      productionAiProviderEnabled: false,
    };
  }

  @Post("check")
  check(@Body() body: { content: string }) {
    return this.moderation.moderateContent(body.content ?? "");
  }
}

@Module({
  controllers: [ModerationController],
  providers: [ModerationService],
  exports: [ModerationService],
})
export class ModerationModule {}
