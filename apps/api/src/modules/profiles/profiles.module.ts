import {
  Body,
  Controller,
  Delete,
  Get,
  Module,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { MarketplaceService } from "../marketplace/marketplace.service";

@Controller("profiles")
class ProfilesController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get("discover")
  discover() {
    return this.marketplace.discoverProfiles();
  }

  @Get("me")
  me() {
    return this.marketplace.getProfileMe();
  }

  @Patch("me")
  updateMe(@Body() body: { nickname?: string; bio?: string; role?: string }) {
    return this.marketplace.updateProfileMe(body);
  }

  @Post("photos")
  uploadPhoto(@Body() body: { imageUrl?: string; faceVisibility?: string }) {
    return this.marketplace.uploadProfilePhoto(body);
  }

  @Delete("photos/:id")
  deletePhoto(@Param("id") id: string) {
    return this.marketplace.deleteProfilePhoto(id);
  }

  @Post("submit-review")
  submitReview() {
    return this.marketplace.submitProfileReview();
  }

  @Post(":id/block")
  blockProfile(@Param("id") id: string) {
    return this.marketplace.blockProfile(id);
  }

  @Post(":id/report")
  reportProfile(
    @Param("id") id: string,
    @Body() body: { category?: string; content?: string },
  ) {
    return this.marketplace.reportProfile(id, body);
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return this.marketplace.getProfileById(id);
  }
}

@Module({
  controllers: [ProfilesController],
})
export class ProfilesModule {}
