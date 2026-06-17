import { Body, Controller, Get, Module, Post } from "@nestjs/common";
import { ModerationService } from "./moderation.service";

@Controller("moderation")
class ModerationController {
  constructor(private readonly moderation: ModerationService) {}

  @Get("rules")
  async rules() {
    return {
      data: await this.moderation.getRules(),
      productionAiProviderEnabled: false,
    };
  }

  @Post("check")
  async check(@Body() body: { content: string }) {
    return this.moderation.moderateContent(body.content ?? "", {
      sourceType: "moderation_check",
      sourceId: "manual_check",
    });
  }
}

@Module({
  controllers: [ModerationController],
  providers: [ModerationService],
  exports: [ModerationService],
})
export class ModerationModule {}
