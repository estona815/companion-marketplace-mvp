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
  mockAdminAuditLogs,
  mockAdminDashboard,
  mockBookings,
  mockHosts,
  mockLedgerEvents,
  mockReports,
  moderationRules,
} from "@companion/shared";

function requireIdempotencyKey(idempotencyKey?: string) {
  if (!idempotencyKey) {
    throw new BadRequestException("Idempotency-Key header is required.");
  }
  return idempotencyKey;
}

@Controller("admin")
class AdminController {
  @Get("dashboard")
  dashboard() {
    return {
      ...mockAdminDashboard,
      safetyBoundary: "adult-only non-sexual public-place marketplace",
      productionProvidersEnabled: false,
    };
  }

  @Get("users")
  users() {
    return {
      data: [
        {
          id: "user_guest_001",
          role: "guest",
          status: "active",
          ageGatePassed: true,
          riskScore: 8,
        },
        {
          id: "user_host_001",
          role: "host",
          status: "active",
          ageGatePassed: true,
          riskScore: 5,
        },
      ],
    };
  }

  @Get("profile-reviews")
  profileReviews() {
    return {
      data: [
        {
          id: "profile_review_guest_001",
          profileId: "profile_guest_001",
          nickname: "보현왕자",
          reviewStatus: "pending_review",
          uploadedPhotos: 3,
        },
        ...mockHosts.map((host) => ({
          id: `profile_review_${host.id}`,
          profileId: host.id,
          nickname: host.nickname,
          reviewStatus: host.reviewStatus,
          uploadedPhotos: 3,
        })),
      ],
    };
  }

  @Post("profile-reviews/:id/approve")
  approveProfile(@Param("id") id: string) {
    return {
      id,
      reviewStatus: "approved",
      auditLog: {
        id: "audit_profile_approve_mock",
        action: "profile_review_approved",
        targetId: id,
      },
    };
  }

  @Post("profile-reviews/:id/reject")
  rejectProfile(@Param("id") id: string, @Body() body: { reason?: string }) {
    return {
      id,
      reviewStatus: "rejected",
      reason: body.reason ?? "policy_review_failed",
      auditLog: {
        id: "audit_profile_reject_mock",
        action: "profile_review_rejected",
        targetId: id,
      },
    };
  }

  @Get("reports")
  reports() {
    return { data: mockReports };
  }

  @Post("reports/:id/resolve")
  resolveReport(@Param("id") id: string, @Body() body: { note?: string }) {
    return {
      id,
      status: "resolved",
      adminNote: body.note ?? "resolved in mock admin",
      auditLog: {
        id: "audit_report_resolve_mock",
        action: "report_resolved",
        targetId: id,
      },
    };
  }

  @Get("bookings")
  bookings() {
    return { data: mockBookings };
  }

  @Post("bookings/:id/refund")
  refundBooking(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
  ) {
    const key = requireIdempotencyKey(idempotencyKey);
    return {
      id,
      status: "refunded",
      ledgerEvent: createMockLedgerEvent({
        eventType: "refund_approved",
        amountCoin: mockBookings[0].totalCoin,
        idempotencyKey: key,
        description: "Admin approved mock refund",
      }),
      auditLog: {
        id: "audit_booking_refund_mock",
        action: "booking_refunded",
        targetId: id,
      },
    };
  }

  @Post("bookings/:id/release-escrow")
  releaseEscrow(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
  ) {
    const key = requireIdempotencyKey(idempotencyKey);
    return {
      id,
      status: "completed",
      ledgerEvent: createMockLedgerEvent({
        eventType: "escrow_release",
        amountCoin: mockBookings[0].hostPayoutCoin,
        idempotencyKey: key,
        description: "Admin released mock escrow to Host",
        userId: "user_host_001",
      }),
      auditLog: {
        id: "audit_release_escrow_mock",
        action: "booking_escrow_released",
        targetId: id,
      },
    };
  }

  @Get("ledger")
  ledger() {
    return { data: mockLedgerEvents, appendOnly: true };
  }

  @Get("payouts")
  payouts() {
    return {
      data: [
        {
          id: "payout_001",
          hostId: "user_host_001",
          amountCoin: 1840,
          provider: "mock_payout_provider",
          status: "pending_review",
          productionPayoutEnabled: false,
        },
      ],
    };
  }

  @Get("moderation-rules")
  moderationRules() {
    return {
      data: moderationRules,
      productionAiProviderEnabled: false,
    };
  }

  @Get("audit-logs")
  auditLogs() {
    return { data: mockAdminAuditLogs };
  }
}

@Module({
  controllers: [AdminController],
})
export class AdminModule {}
