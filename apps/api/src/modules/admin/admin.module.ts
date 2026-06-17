import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Module,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { requireIdempotencyKey } from "../../common/request";
import { MarketplaceService } from "../marketplace/marketplace.service";
import { ModerationService } from "../moderation/moderation.service";
import { ModerationModule } from "../moderation/moderation.module";

@Controller("admin")
class AdminController {
  constructor(
    private readonly marketplace: MarketplaceService,
    private readonly moderation: ModerationService,
  ) {}

  @Get("dashboard")
  dashboard() {
    return this.marketplace.adminDashboard();
  }

  @Get("users")
  users() {
    return this.marketplace.adminUsers();
  }

  @Get("profile-reviews")
  profileReviews() {
    return this.marketplace.adminProfileReviews();
  }

  @Post("profile-reviews/:id/approve")
  approveProfile(@Param("id") id: string) {
    return this.marketplace.approveProfile(id);
  }

  @Post("profile-reviews/:id/reject")
  rejectProfile(@Param("id") id: string, @Body() body: { reason?: string }) {
    return this.marketplace.rejectProfile(id, body);
  }

  @Get("reports")
  reports() {
    return this.marketplace.reports();
  }

  @Post("reports/:id/resolve")
  resolveReport(@Param("id") id: string, @Body() body: { note?: string }) {
    return this.marketplace.resolveReport(id, body);
  }

  @Get("bookings")
  bookings() {
    return this.marketplace.adminBookings();
  }

  @Post("bookings/:id/refund")
  refundBooking(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
  ) {
    return this.marketplace.refundBooking(
      id,
      requireIdempotencyKey(idempotencyKey),
    );
  }

  @Post("bookings/:id/release-escrow")
  releaseEscrow(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
  ) {
    return this.marketplace.releaseEscrowAdmin(
      id,
      requireIdempotencyKey(idempotencyKey),
    );
  }

  @Get("ledger")
  ledger() {
    return this.marketplace.adminLedger();
  }

  @Get("ledger/reconciliation")
  ledgerReconciliation() {
    return this.marketplace.ledgerReconciliation();
  }

  @Get("payouts")
  payouts() {
    return this.marketplace.adminPayouts();
  }

  @Get("moderation-rules")
  async moderationRules() {
    return {
      data: await this.moderation.getRules(),
      productionAiProviderEnabled: false,
    };
  }

  @Post("moderation-rules")
  createModerationRule(
    @Body()
    body: {
      ruleType?: string;
      pattern?: string;
      severity?: string;
      action?: string;
      active?: boolean;
    },
  ) {
    return this.marketplace.createModerationRule(body);
  }

  @Patch("moderation-rules/:id")
  updateModerationRule(
    @Param("id") id: string,
    @Body()
    body: {
      ruleType?: string;
      pattern?: string;
      severity?: string;
      action?: string;
      active?: boolean;
    },
  ) {
    return this.marketplace.updateModerationRule(id, body);
  }

  @Delete("moderation-rules/:id")
  disableModerationRule(@Param("id") id: string) {
    return this.marketplace.disableModerationRule(id);
  }

  @Get("audit-logs")
  auditLogs() {
    return this.marketplace.adminAuditLogs();
  }
}

@Module({
  imports: [ModerationModule],
  controllers: [AdminController],
})
export class AdminModule {}
