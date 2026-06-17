import { Controller, Get, Module } from "@nestjs/common";

@Controller("admin")
class AdminController {
  @Get("dashboard")
  dashboard() {
    return {
      users: 128,
      activeUsers: 42,
      matchRequests: 311,
      bookings: 27,
      reports: 8,
      payoutPendingCoin: 1840
    };
  }
}

@Module({
  controllers: [AdminController]
})
export class AdminModule {}

