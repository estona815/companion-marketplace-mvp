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
import {
  mockGuestProfile,
  mockHosts,
  onboardingSteps,
  safetyBoundary,
} from "@companion/shared";

@Controller("profiles")
class ProfilesController {
  @Get("discover")
  discover() {
    return {
      data: mockHosts,
      policy: "approved_hosts_only",
      safetyBoundary: safetyBoundary.blocked,
    };
  }

  @Get("me")
  me() {
    return {
      ...mockGuestProfile,
      onboardingSteps,
    };
  }

  @Patch("me")
  updateMe(@Body() body: { nickname?: string; bio?: string; role?: string }) {
    return {
      ...mockGuestProfile,
      ...body,
      reviewStatus: "pending_review",
      moderationStatus: "pending_review",
    };
  }

  @Post("photos")
  uploadPhoto(@Body() body: { imageUrl?: string; faceVisibility?: string }) {
    return {
      id: "photo_mock_pending",
      imageUrl: body.imageUrl ?? "mock-upload://profile-photo",
      faceVisibility: body.faceVisibility ?? "private",
      reviewStatus: "pending_review",
      provider: "mock-object-storage",
    };
  }

  @Delete("photos/:id")
  deletePhoto(@Param("id") id: string) {
    return {
      id,
      deleted: true,
      reviewStatus: "deleted_by_user",
    };
  }

  @Post("submit-review")
  submitReview() {
    return {
      profileId: mockGuestProfile.id,
      reviewStatus: "pending_review",
      requiredPhotos: 3,
      uploadedPhotos: mockGuestProfile.uploadedPhotos,
    };
  }

  @Post(":id/block")
  blockProfile(@Param("id") id: string) {
    return {
      profileId: id,
      blocked: true,
      chatDisabled: true,
    };
  }

  @Post(":id/report")
  reportProfile(
    @Param("id") id: string,
    @Body() body: { category?: string; content?: string },
  ) {
    return {
      id: "report_profile_mock",
      targetType: "profile",
      targetId: id,
      category: body.category ?? "harassment",
      status: "open",
      content: body.content ?? "",
    };
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    const host = mockHosts.find((item) => item.id === id || item.userId === id);
    return {
      data: host ?? mockHosts[0],
      policy: "approved_profile_detail_only",
    };
  }
}

@Module({
  controllers: [ProfilesController],
})
export class ProfilesModule {}
