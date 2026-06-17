import { Body, Controller, Module, Post } from "@nestjs/common";

@Controller("auth")
class AuthController {
  @Post("age-gate")
  ageGate(@Body() body: { birthdate?: string }) {
    return {
      provider: "mock-age-verification",
      ageGatePassed: true,
      birthdate: body.birthdate ?? null
    };
  }

  @Post("login")
  login() {
    return {
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token"
    };
  }
}

@Module({
  controllers: [AuthController]
})
export class AuthModule {}

