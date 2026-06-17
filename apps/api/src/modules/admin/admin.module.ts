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
  Query,
} from "@nestjs/common";
import { requireIdempotencyKey } from "../../common/request";
import {
  AdminAuditContext,
  buildAdminAuditContext,
} from "../../common/security-context";
import { Roles } from "../../common/roles.decorator";
import { MarketplaceService } from "../marketplace/marketplace.service";
import { ModerationService } from "../moderation/moderation.service";
import { ModerationModule } from "../moderation/moderation.module";

type RawHeaders = Record<string, string | string[] | undefined>;

@Controller("admin")
@Roles("admin", "safety_admin", "finance_admin")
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
  @Roles("admin", "safety_admin")
  approveProfile(@Param("id") id: string, @Headers() headers: RawHeaders) {
    return this.marketplace.approveProfile(id, this.adminContext(headers));
  }

  @Post("profile-reviews/:id/reject")
  @Roles("admin", "safety_admin")
  rejectProfile(
    @Param("id") id: string,
    @Headers() headers: RawHeaders,
    @Body() body: { reason?: string },
  ) {
    return this.marketplace.rejectProfile(id, body, this.adminContext(headers));
  }

  @Get("reports")
  reports() {
    return this.marketplace.reports();
  }

  @Post("reports/:id/resolve")
  @Roles("admin", "safety_admin")
  resolveReport(
    @Param("id") id: string,
    @Headers() headers: RawHeaders,
    @Body() body: { note?: string },
  ) {
    return this.marketplace.resolveReport(id, body, this.adminContext(headers));
  }

  @Get("bookings")
  bookings() {
    return this.marketplace.adminBookings();
  }

  @Post("bookings/:id/refund")
  @Roles("admin", "finance_admin")
  refundBooking(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Headers() headers: RawHeaders,
    @Body() body: { reason?: string },
  ) {
    const normalized = requireIdempotencyKey(idempotencyKey);
    return this.marketplace.refundBooking(
      id,
      normalized,
      body,
      this.adminContext(headers, { idempotencyKey: normalized }),
    );
  }

  @Post("bookings/:id/release-escrow")
  @Roles("admin", "finance_admin")
  releaseEscrow(
    @Param("id") id: string,
    @Headers("idempotency-key") idempotencyKey: string | undefined,
    @Headers() headers: RawHeaders,
    @Body() body: { reason?: string },
  ) {
    const normalized = requireIdempotencyKey(idempotencyKey);
    return this.marketplace.releaseEscrowAdmin(
      id,
      normalized,
      body,
      this.adminContext(headers, { idempotencyKey: normalized }),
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
  @Roles("admin", "finance_admin")
  payouts() {
    return this.marketplace.adminPayouts();
  }

  @Get("moderation-rules")
  @Roles("admin", "safety_admin")
  async moderationRules() {
    return {
      data: await this.moderation.getRules(),
      productionAiProviderEnabled: false,
    };
  }

  @Post("moderation-rules")
  @Roles("admin", "safety_admin")
  createModerationRule(
    @Headers() headers: RawHeaders,
    @Body()
    body: {
      ruleType?: string;
      pattern?: string;
      severity?: string;
      action?: string;
      active?: boolean;
      reason?: string;
    },
  ) {
    return this.marketplace.createModerationRule(
      body,
      this.adminContext(headers),
    );
  }

  @Patch("moderation-rules/:id")
  @Roles("admin", "safety_admin")
  updateModerationRule(
    @Param("id") id: string,
    @Headers() headers: RawHeaders,
    @Body()
    body: {
      ruleType?: string;
      pattern?: string;
      severity?: string;
      action?: string;
      active?: boolean;
      reason?: string;
    },
  ) {
    return this.marketplace.updateModerationRule(
      id,
      body,
      this.adminContext(headers),
    );
  }

  @Delete("moderation-rules/:id")
  @Roles("admin", "safety_admin")
  disableModerationRule(
    @Param("id") id: string,
    @Headers() headers: RawHeaders,
    @Body() body: { reason?: string },
  ) {
    return this.marketplace.disableModerationRule(
      id,
      body,
      this.adminContext(headers),
    );
  }

  @Get("audit-logs")
  auditLogs(
    @Query("actorId") actorId?: string,
    @Query("actorRole") actorRole?: string,
    @Query("action") action?: string,
    @Query("targetType") targetType?: string,
    @Query("targetId") targetId?: string,
    @Query("from") from?: string,
    @Query("to") to?: string,
    @Query("limit") limit?: string,
  ) {
    return this.marketplace.adminAuditLogs({
      actorId,
      actorRole,
      action,
      targetType,
      targetId,
      from,
      to,
      limit: limit ? Number.parseInt(limit, 10) : undefined,
    });
  }

  private adminContext(
    headers: RawHeaders,
    overrides: { idempotencyKey?: string } = {},
  ): AdminAuditContext {
    return buildAdminAuditContext(headers, overrides);
  }
}

@Module({
  imports: [ModerationModule],
  controllers: [AdminController],
})
export class AdminModule {}
