import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Module,
  Param,
  Post,
} from "@nestjs/common";
import {
  createMockLedgerEvent,
  estimateBookingCoins,
  mockBookings,
} from "@companion/shared";

function requireIdempotencyKey(idempotencyKey?: string) {
  if (!idempotencyKey) {
    throw new BadRequestException("Idempotency-Key header is required.");
  }
  return idempotencyKey;
}

@Controller("bookings")
class BookingsController {
  @Get()
  list() {
    return {
      data: mockBookings,
      policy: "public_place_bookings_only",
    };
  }

  @Get(":id")
  detail(@Param("id") id: string) {
    return {
      data:
        mockBookings.find((booking) => booking.id === id) ?? mockBookings[0],
    };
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
    if (!body.publicPlaceConfirmed) {
      throw new BadRequestException("publicPlaceConfirmed is required.");
    }

    const estimate = estimateBookingCoins({
      hourlyRateCoin: body.hourlyRateCoin ?? 100,
      durationHours: body.durationHours ?? 3,
    });
    return {
      id: "booking_mock",
      status: "pending_host_confirmation",
      roomId: body.roomId ?? "room_001",
      hostId: body.hostId ?? "user_host_001",
      locationLabel: body.locationLabel ?? "성수 공공 전시장 앞 카페",
      locationCategory: body.locationCategory ?? "cafe",
      publicPlaceConfirmed: true,
      estimate,
      nextAction: "host_confirmation",
    };
  }

  @Post(":id/confirm-host")
  confirmHost(@Param("id") id: string) {
    return {
      id,
      status: "pending_guest_payment",
      nextAction: "guest_escrow_payment",
    };
  }

  @Post(":id/pay")
  pay(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
  ) {
    const key = requireIdempotencyKey(idempotencyKey);
    const booking =
      mockBookings.find((item) => item.id === id) ?? mockBookings[0];
    return {
      id,
      status: "paid_escrow",
      ledgerEvent: createMockLedgerEvent({
        eventType: "escrow_hold",
        amountCoin: -booking.totalCoin,
        idempotencyKey: key,
        description: "Booking escrow hold",
      }),
      provider: "mock_internal_wallet",
    };
  }

  @Post(":id/checkin")
  checkin(
    @Param("id") id: string,
    @Body() body: { role?: "guest" | "host"; safetyConfirmed?: boolean },
  ) {
    const role = body.role ?? "guest";
    const bothCheckedIn = role === "host";
    return {
      id,
      checkin: {
        userRole: role,
        safetyConfirmed: body.safetyConfirmed ?? true,
        method: "mock_button",
      },
      status: bothCheckedIn ? "active" : "checkin_pending",
      note: bothCheckedIn
        ? "Both sides checked in; booking is active."
        : "One-sided check-in recorded; waiting for the other side.",
    };
  }

  @Post(":id/request-extension")
  requestExtension(
    @Param("id") id: string,
    @Body() body: { durationHours?: number },
  ) {
    const estimate = estimateBookingCoins({
      hourlyRateCoin: mockBookings[0].hourlyRateCoin,
      durationHours: body.durationHours ?? 1,
    });
    return {
      id,
      status: "extension_pending",
      extension: {
        id: "extension_mock",
        durationHours: body.durationHours ?? 1,
        additionalCoin: estimate.total,
        guestConfirmed: false,
        hostConfirmed: false,
        paymentStatus: "pending",
      },
    };
  }

  @Post(":id/respond-extension")
  respondExtension(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Body() body: { accept?: boolean },
  ) {
    const key = requireIdempotencyKey(idempotencyKey);
    return {
      id,
      status: body.accept === false ? "paid_escrow" : "active",
      extension: {
        id: "extension_mock",
        guestConfirmed: true,
        hostConfirmed: body.accept !== false,
        paymentStatus: body.accept === false ? "not_charged" : "paid_mock",
      },
      ledgerEvent:
        body.accept === false
          ? null
          : createMockLedgerEvent({
              eventType: "escrow_hold",
              amountCoin: -100,
              idempotencyKey: key,
              description: "Booking extension escrow hold",
            }),
    };
  }

  @Post(":id/complete")
  complete(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
  ) {
    const key = requireIdempotencyKey(idempotencyKey);
    return {
      id,
      status: "completed",
      escrow: "released_mock",
      ledgerEvents: [
        createMockLedgerEvent({
          eventType: "escrow_release",
          amountCoin: mockBookings[0].hostPayoutCoin,
          idempotencyKey: `${key}:release`,
          description: "Release mock escrow to Host",
          userId: "user_host_001",
        }),
        createMockLedgerEvent({
          eventType: "platform_fee",
          amountCoin: mockBookings[0].platformFeeCoin,
          idempotencyKey: `${key}:fee`,
          description: "Record mock platform fee",
          userId: "platform",
        }),
      ],
      nextAction: "review",
    };
  }

  @Post(":id/cancel")
  cancel(@Param("id") id: string) {
    return {
      id,
      status: "cancelled",
      refundStatus: "policy_review_required",
    };
  }

  @Post(":id/dispute")
  dispute(@Param("id") id: string, @Body() body: { reason?: string }) {
    return {
      id,
      status: "disputed",
      escrow: "locked_until_admin_resolution",
      report: {
        id: "report_booking_dispute_mock",
        status: "open",
        content: body.reason ?? "booking dispute",
      },
    };
  }
}

@Module({
  controllers: [BookingsController],
})
export class BookingsModule {}
