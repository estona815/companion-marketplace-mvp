import { Body, Controller, Module, Post } from "@nestjs/common";

@Controller("reviews")
class ReviewsController {
  @Post()
  create(@Body() body: { rating: number; content?: string }) {
    return {
      id: "review_mock",
      rating: body.rating,
      content: body.content ?? "",
      reviewStatus: "pending_review"
    };
  }
}

@Module({
  controllers: [ReviewsController]
})
export class ReviewsModule {}

