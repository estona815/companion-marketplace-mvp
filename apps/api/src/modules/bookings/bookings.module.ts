import {
  Body,
  Controller,
  Get,
  Headers,
  Module,
  Param,
  Post,
} from "@nestjs/common";
import { requireIdempotencyKey } from "../../common/request";
import { MarketplaceService } from "../marketplace/marketplace.service";

@Controller("bookings")
class BookingsController {
  constructor(private readonly marketplace: MarketplaceService) {}

  @Get()
  list() {
    return this.marketplace.listBookings();
  }

  @Get(":id")
  detail(@Param("id") id: string) {
    return this.marketplace.getBooking(id);
  }

  @Post()
  create(
    @Body()
    body: {
      roomId?: string;
      hostId?: string;
      hourlyRateCoin?: number;
      durationHours?: number;
      locationLabel?: string;
      locationCategory?: string;
      publicPlaceConfirmed?: boolean;
    },
  ) {
    return this.marketplace.createBooking(body);
  }

  @Post(":id/confirm-host")
  confirmHost(@Param("id") id: string) {
    return this.marketplace.confirmBookingHost(id);
  }

  @Post(":id/pay")
  pay(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
  ) {
    return this.marketplace.payBooking(
      id,
      requireIdempotencyKey(idempotencyKey),
    );
  }

  @Post(":id/checkin")
  checkin(
    @Param("id") id: string,
    @Body() body: { role?: "guest" | "host"; safetyConfirmed?: boolean },
  ) {
    return this.marketplace.checkinBooking(id, body);
  }

  @Post(":id/request-extension")
  requestExtension(
    @Param("id") id: string,
    @Body() body: { durationHours?: number },
  ) {
    return this.marketplace.requestExtension(id, body);
  }

  @Post(":id/respond-extension")
  respondExtension(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Body() body: { accept?: boolean },
  ) {
    return this.marketplace.respondExtension(
      id,
      requireIdempotencyKey(idempotencyKey),
      body,
    );
  }

  @Post(":id/complete")
  complete(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
  ) {
    return this.marketplace.completeBooking(
      id,
      requireIdempotencyKey(idempotencyKey),
    );
  }

  @Post(":id/cancel")
  cancel(@Param("id") id: string) {
    return this.marketplace.cancelBooking(id);
  }

  @Post(":id/dispute")
  dispute(@Param("id") id: string, @Body() body: { reason?: string }) {
    return this.marketplace.disputeBooking(id, body);
  }
}

@Module({
  controllers: [BookingsController],
})
export class BookingsModule {}
