import { Controller, Get, Module } from "@nestjs/common";

@Controller("health")
class HealthController {
  @Get()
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
