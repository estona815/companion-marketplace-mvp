import { Body, Controller, Get, Module, Post } from "@nestjs/common";
import { mockReports } from "@companion/shared";

@Controller("reports")
class ReportsController {
  @Get()
  list() {
    return {
      data: mockReports
    };
  }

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
