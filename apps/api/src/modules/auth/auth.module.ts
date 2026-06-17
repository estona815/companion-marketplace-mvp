import { Body, Controller, Module, Post } from "@nestjs/common";
import { MarketplaceService } from "../marketplace/marketplace.service";
import { Public } from "../../common/roles.decorator";

@Controller("auth")
class AuthController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Post("signup")
  @Public()
  signup(@Body() body: { email?: string; role?: string }) {
    return this.marketplace.signup(body);
  }

  @Post("age-gate")
  @Public()
  ageGate(@Body() body: { birthdate?: string }) {
    return this.marketplace.ageGate(body);
  }

  @Post("login")
  @Public()
  login() {
    return this.marketplace.login();
  }

  @Post("verify-phone")
  @Public()
  verifyPhone(@Body() body: { phone?: string }) {
    return this.marketplace.verifyPhone(body);
  }

  @Post("refresh")
  @Public()
  refresh() {
    return {
      accessToken: "mock-access-token-refreshed",
      refreshToken: "mock-refresh-token",
    };
  }

  @Post("logout")
  @Public()
  logout() {
    return { ok: true, provider: "mock_email_auth" };
  }
}

@Module({
  controllers: [AuthController],
})
export class AuthModule {}
