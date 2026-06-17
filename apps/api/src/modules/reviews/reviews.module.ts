import { Body, Controller, Get, Module, Post } from "@nestjs/common";
import { MarketplaceService } from "../marketplace/marketplace.service";

@Controller("reviews")
class ReviewsController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get()
  list() {
    return this.marketplace.reviews();
  }

  @Post()
  create(
    @Body() body: { bookingId?: string; rating: number; content?: string },
  ) {
    return this.marketplace.createReview(body);
  }
}

@Module({
  controllers: [ReviewsController],
})
export class ReviewsModule {}
