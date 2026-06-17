import { Body, Controller, Module, Post } from "@nestjs/common";

@Controller("reports")
class ReportsController {
  @Post()
  create(@Body() body: { targetType: string; category: string }) {
    return {
      id: "report_mock",
      status: "open",
      targetType: body.targetType,
      category: body.category
    };
  }
}

@Module({
  controllers: [ReportsController]
})
export class ReportsModule {}

