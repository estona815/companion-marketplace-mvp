import { Body, Controller, Module, Post } from "@nestjs/common";
import { MarketplaceService } from "../marketplace/marketplace.service";

@Controller("auth")
class AuthController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Post("signup")
  signup(@Body() body: { email?: string; role?: string }) {
    return this.marketplace.signup(body);
  }

  @Post("age-gate")
  ageGate(@Body() body: { birthdate?: string }) {
    return this.marketplace.ageGate(body);
  }

  @Post("login")
  login() {
    return this.marketplace.login();
  }

  @Post("verify-phone")
  verifyPhone(@Body() body: { phone?: string }) {
    return this.marketplace.verifyPhone(body);
  }

  @Post("refresh")
  refresh() {
    return {
      accessToken: "mock-access-token-refreshed",
      refreshToken: "mock-refresh-token",
    };
  }

  @Post("logout")
  logout() {
    return { ok: true, provider: "mock_email_auth" };
  }
}

@Module({
  controllers: [AuthController],
})
export class AuthModule {}
