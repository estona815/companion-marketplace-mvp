import { Controller, Get, Module } from "@nestjs/common";
import { Public } from "../../common/roles.decorator";

@Controller("health")
class HealthController {
  @Get()
  @Public()
  getHealth() {
    return {
      ok: true,
      service: "companion-api",
      mode: "public-mvp",
    };
  }
}

@Module({
  controllers: [HealthController],
})
export class HealthModule {}
