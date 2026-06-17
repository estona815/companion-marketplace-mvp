import { Body, Controller, Module, Post } from "@nestjs/common";
import {
  mockGuestProfile,
  onboardingSteps,
  safetyBoundary,
} from "@companion/shared";

@Controller("auth")
class AuthController {
  @Post("signup")
  signup(@Body() body: { email?: string; role?: string }) {
    return {
      user: {
        id: "user_guest_001",
        email: body.email ?? "guest@example.com",
        role: body.role ?? "guest",
        accountStatus: "active",
        ageGatePassed: false,
      },
      provider: "mock_email_auth",
      tokenPreview: "mock-only-no-production-auth",
    };
  }

  @Post("age-gate")
  ageGate(@Body() body: { birthdate?: string }) {
    return {
      provider: "mock-age-verification",
      ageGatePassed: true,
      birthdate: body.birthdate ?? null,
      minimumAge: 19,
      restrictedUntilPassed: true,
    };
  }

  @Post("login")
  login() {
    return {
      user: mockGuestProfile,
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
      onboardingSteps,
      safetyBoundary,
    };
  }

  @Post("verify-phone")
  verifyPhone(@Body() body: { phone?: string }) {
    return {
      provider: "mock-phone-verification",
      phone: body.phone ? "masked_mock_phone" : null,
      verified: true,
      productionProviderEnabled: false,
    };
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
