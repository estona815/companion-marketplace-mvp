import { Body, Controller, Get, Module, Post } from "@nestjs/common";
import { mockReviews } from "@companion/shared";

@Controller("reviews")
class ReviewsController {
  @Get()
  list() {
    return {
      data: mockReviews,
      moderationRequired: true,
    };
  }

  @Post()
  create(@Body() body: { rating: number; content?: string }) {
    return {
      id: "review_mock",
      rating: body.rating,
      content: body.content ?? "",
      reviewStatus: "pending_review",
    };
  }
}

@Module({
  controllers: [ReviewsController],
})
export class ReviewsModule {}
