import { Controller, Get, Module } from "@nestjs/common";
import { mockHosts } from "@companion/shared";

@Controller("profiles")
class ProfilesController {
  @Get("discover")
  discover() {
    return {
      data: mockHosts,
      policy: "approved_hosts_only"
    };
  }

  @Get("me")
  me() {
    return {
      id: "profile_me",
      reviewStatus: "pending_review",
      requiredPhotos: 3
    };
  }
}

@Module({
  controllers: [ProfilesController]
})
export class ProfilesModule {}

