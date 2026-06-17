import { Body, Controller, Get, Module, Post } from "@nestjs/common";
import { MarketplaceService } from "../marketplace/marketplace.service";

@Controller("reports")
class ReportsController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get()
  list() {
    return this.marketplace.reports();
  }

  @Post()
  async create(
    @Body()
    body: {
      targetType: string;
      targetId?: string;
      targetUserId?: string;
      category: string;
      content?: string;
    },
  ) {
    const report = await this.marketplace.createReport({
      targetType: body.targetType,
      targetId: body.targetId ?? "manual_report",
      targetUserId: body.targetUserId,
      category: body.category,
      content: body.content,
    });
    return {
      id: report.id,
      status: report.status,
      targetType: report.targetType,
      category: report.category,
    };
  }
}

@Module({
  controllers: [ReportsController],
})
export class ReportsModule {}
