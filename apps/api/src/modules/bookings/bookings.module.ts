import { Body, Controller, Headers, Module, Post } from "@nestjs/common";
import { estimateBookingCoins } from "@companion/shared";

@Controller("bookings")
class BookingsController {
  @Post()
  create(@Body() body: { hourlyRateCoin?: number; durationHours?: number }) {
    const estimate = estimateBookingCoins({
      hourlyRateCoin: body.hourlyRateCoin ?? 100,
      durationHours: body.durationHours ?? 3
    });
    return {
      id: "booking_mock",
      status: "pending_host_confirmation",
      estimate
    };
  }

  @Post(":id/pay")
  pay(@Headers("idempotency-key") idempotencyKey: string) {
    return {
      status: "paid_escrow",
      ledgerEvent: "escrow_hold",
      idempotencyKey
    };
  }
}

@Module({
  controllers: [BookingsController]
})
export class BookingsModule {}

