import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  BookingStatus,
  ModerationStatus,
  Prisma,
  ReviewStatus,
  UserRole,
} from "@prisma/client";
import {
  estimateBookingCoins,
  onboardingSteps,
  pricingDefaults,
  safetyBoundary,
} from "@companion/shared";
import { PrismaService } from "../../common/prisma.service";
import {
  optionalString,
  positiveInt,
  requiredString,
} from "../../common/request";
import {
  sanitizeForLog,
  type AdminAuditContext,
} from "../../common/security-context";
import {
  mockAgeVerificationProvider,
  mockPaymentProvider,
  mockPayoutProvider,
} from "../../providers/provider-adapters";
import { ModerationService } from "../moderation/moderation.service";

const guestId = "user_guest_001";
const hostId = "user_host_001";
const adminId = "user_admin_001";
const platformId = "platform";

type Tx = Prisma.TransactionClient;
type ProfileWithRelations = Prisma.ProfileGetPayload<{
  include: { user: true; tags: true; photos: true };
}>;
type BookingWithRelations = Prisma.BookingGetPayload<{
  include: { checkins: true; room: true };
}>;

@Injectable()
export class MarketplaceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly moderation: ModerationService,
  ) {}

  async signup(body: { email?: string; role?: string }) {
    const role = this.parseRole(body.role);
    const email =
      optionalString(body.email, 254) ?? `guest-${Date.now()}@example.com`;
    const user = await this.prisma.user.upsert({
      where: { email },
      update: { role },
      create: {
        email,
        role,
        ageGatePassed: false,
        birthdateVerified: false,
        wallet: { create: { balanceCoin: 0, lockedCoin: 0 } },
      },
      include: { profile: true },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        accountStatus: user.status,
        ageGatePassed: user.ageGatePassed,
      },
      provider: "mock_email_auth",
      tokenPreview: "mock-only-no-production-auth",
    };
  }

  async ageGate(body: { birthdate?: string }) {
    const result = await mockAgeVerificationProvider.verifyAdult({
      birthdate: optionalString(body.birthdate, 32),
    });
    await this.prisma.user.update({
      where: { id: guestId },
      data: {
        ageGatePassed: result.passed,
        birthdateVerified: result.passed,
      },
    });

    return {
      provider: mockAgeVerificationProvider.name,
      ageGatePassed: result.passed,
      birthdate: body.birthdate ?? null,
      minimumAge: result.minimumAge,
      restrictedUntilPassed: true,
      productionProviderEnabled: result.providerRef.startsWith("live_"),
    };
  }

  async login() {
    const profile = await this.getProfileForUser(guestId);
    return {
      user: this.mapOwnProfile(profile),
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
      onboardingSteps,
      safetyBoundary,
    };
  }

  verifyPhone(body: { phone?: string }) {
    return {
      provider: "mock-phone-verification",
      phone: body.phone ? "masked_mock_phone" : null,
      verified: true,
      productionProviderEnabled: false,
    };
  }

  async discoverProfiles() {
    const profiles = await this.prisma.profile.findMany({
      where: {
        reviewStatus: ReviewStatus.approved,
        visibilityStatus: "public",
        user: {
          ageGatePassed: true,
          status: "active",
        },
      },
      include: { user: true, tags: true, photos: true },
      orderBy: [{ createdAt: "asc" }],
    });

    return {
      data: profiles.map((profile) => this.mapHostProfile(profile)),
      policy: "approved_hosts_only",
      safetyBoundary: safetyBoundary.blocked,
    };
  }

  async getProfileMe() {
    const profile = await this.getProfileForUser(guestId);
    return {
      ...this.mapOwnProfile(profile),
      onboardingSteps,
    };
  }

  async updateProfileMe(body: {
    nickname?: string;
    bio?: string;
    role?: string;
  }) {
    const nickname = optionalString(body.nickname, 32);
    const bio = optionalString(body.bio, 500);
    const moderation = await this.moderation.moderateContent(
      [nickname, bio].filter(Boolean).join(" "),
      {
        userId: guestId,
        sourceType: "profile",
        sourceId: "profile_guest_001",
      },
    );

    if (!moderation.allow) {
      return {
        profileId: "profile_guest_001",
        reviewStatus: "pending_review",
        moderationStatus: moderation.adminReviewRequired
          ? "pending_review"
          : "blocked",
        moderation,
      };
    }

    const profile = await this.prisma.profile.update({
      where: { userId: guestId },
      data: {
        nickname,
        bio,
        reviewStatus: ReviewStatus.pending_review,
      },
      include: { user: true, tags: true, photos: true },
    });

    return {
      ...this.mapOwnProfile(profile),
      moderationStatus: "allowed",
      moderation,
    };
  }

  async uploadProfilePhoto(body: {
    imageUrl?: string;
    faceVisibility?: string;
  }) {
    const imageUrl =
      optionalString(body.imageUrl, 600) ?? "mock-upload://profile-photo";
    const profile = await this.getProfileForUser(guestId);
    const photo = await this.prisma.profilePhoto.create({
      data: {
        profileId: profile.id,
        imageUrl,
        faceVisibility: optionalString(body.faceVisibility, 32) ?? "private",
        reviewStatus: ReviewStatus.pending_review,
      },
    });

    return {
      id: photo.id,
      imageUrl: photo.imageUrl,
      faceVisibility: photo.faceVisibility,
      reviewStatus: photo.reviewStatus,
      provider: "mock-object-storage",
    };
  }

  async deleteProfilePhoto(id: string) {
    await this.prisma.profilePhoto.delete({ where: { id } });
    return {
      id,
      deleted: true,
      reviewStatus: "deleted_by_user",
    };
  }

  async submitProfileReview() {
    const profile = await this.prisma.profile.update({
      where: { userId: guestId },
      data: { reviewStatus: ReviewStatus.pending_review },
      include: { photos: true },
    });

    return {
      profileId: profile.id,
      reviewStatus: profile.reviewStatus,
      requiredPhotos: 3,
      uploadedPhotos: profile.photos.length,
    };
  }

  async getProfileById(id: string) {
    const profile = await this.prisma.profile.findFirst({
      where: {
        OR: [{ id }, { userId: id }],
        reviewStatus: ReviewStatus.approved,
        visibilityStatus: "public",
      },
      include: { user: true, tags: true, photos: true },
    });

    if (!profile) {
      throw new NotFoundException("Approved public profile was not found.");
    }

    return {
      data: this.mapHostProfile(profile),
      policy: "approved_profile_detail_only",
    };
  }

  async blockProfile(id: string) {
    const target = await this.findUserByProfileOrUserId(id);
    await this.prisma.userBlock.upsert({
      where: {
        blockerId_blockedUserId: {
          blockerId: guestId,
          blockedUserId: target.id,
        },
      },
      update: {},
      create: {
        blockerId: guestId,
        blockedUserId: target.id,
        reason: "user_requested_block",
      },
    });

    return {
      profileId: id,
      blockedUserId: target.id,
      blocked: true,
      chatDisabled: true,
    };
  }

  async reportProfile(
    id: string,
    body: { category?: string; content?: string },
  ) {
    const target = await this.findUserByProfileOrUserId(id);
    const content = optionalString(body.content, 500) ?? "";
    const moderation = await this.moderation.moderateContent(content, {
      userId: guestId,
      sourceType: "profile_report",
      sourceId: id,
    });
    const report = await this.prisma.report.create({
      data: {
        reporterId: guestId,
        targetUserId: target.id,
        targetType: "profile",
        targetId: id,
        category: optionalString(body.category, 64) ?? "harassment",
        content,
        status: moderation.adminReviewRequired ? "reviewing" : "open",
      },
    });

    return this.mapReport(report);
  }

  async listMatchRequests(direction: "incoming" | "outgoing") {
    const requests = await this.prisma.matchRequest.findMany({
      where: direction === "incoming" ? { hostId } : { guestId },
      orderBy: { createdAt: "desc" },
    });

    return {
      data: await Promise.all(
        requests.map((request) => this.mapMatch(request)),
      ),
      role: direction === "incoming" ? "host" : "guest",
    };
  }

  async createMatchRequest(
    idempotencyKey: string,
    body: { hostId: string; message40: string },
  ) {
    const message40 = requiredString(body.message40, "message40", 40);
    const target = await this.findUserByProfileOrUserId(body.hostId);
    const moderation = await this.moderation.moderateContent(message40, {
      userId: guestId,
      sourceType: "match_request",
      sourceId: target.id,
    });
    const hostProfile = await this.getProfileForUser(target.id);

    if (!moderation.allow) {
      const blocked = await this.prisma.matchRequest.create({
        data: {
          guestId,
          hostId: target.id,
          message40: moderation.sanitizedContent.slice(0, 40),
          feeCoin: hostProfile.matchRequestFeeCoin,
          status: "blocked_by_moderation",
          moderationStatus: moderation.adminReviewRequired
            ? ModerationStatus.pending_review
            : ModerationStatus.blocked,
        },
      });

      return {
        ...(await this.mapMatch(blocked)),
        moderation,
        ledgerEvent: null,
      };
    }

    const duplicate = await this.prisma.matchRequest.findFirst({
      where: {
        guestId,
        hostId: target.id,
        status: { in: ["sent", "accepted"] },
      },
      orderBy: { createdAt: "desc" },
    });

    if (duplicate) {
      return {
        ...(await this.mapMatch(duplicate)),
        duplicate: true,
        moderation,
        ledgerEvent: null,
      };
    }

    return this.prisma.$transaction(async (tx) => {
      const existingLedger = await tx.ledgerEvent.findUnique({
        where: { idempotencyKey },
      });
      if (existingLedger) {
        return {
          status: "idempotent_replay",
          moderation,
          ledgerEvent: this.mapLedger(existingLedger),
        };
      }

      const feeCoin = Math.max(
        pricingDefaults.minMatchRequestFeeCoin,
        hostProfile.matchRequestFeeCoin,
      );
      const wallet = await this.applyWalletDelta(tx, guestId, -feeCoin, 0);
      const request = await tx.matchRequest.create({
        data: {
          guestId,
          hostId: target.id,
          message40: moderation.sanitizedContent.slice(0, 40),
          feeCoin,
          status: "sent",
          moderationStatus: ModerationStatus.allowed,
        },
      });
      const ledger = await tx.ledgerEvent.create({
        data: {
          userId: guestId,
          relatedUserId: target.id,
          eventType: "coin_spend_match_request",
          amountCoin: -feeCoin,
          balanceAfterCoin: wallet.balanceCoin,
          lockedAfterCoin: wallet.lockedCoin,
          status: "posted",
          idempotencyKey,
          description: "Match request anti-spam fee",
          metadataJson: { matchRequestId: request.id },
        },
      });

      return {
        ...(await this.mapMatch(request)),
        moderation,
        ledgerEvent: this.mapLedger(ledger),
      };
    });
  }

  async acceptMatchRequest(id: string) {
    const request = await this.prisma.matchRequest.update({
      where: { id },
      data: {
        status: "accepted",
        respondedAt: new Date(),
      },
    });
    const room = await this.prisma.chatRoom.upsert({
      where: { matchRequestId: id },
      update: { status: "open" },
      create: {
        matchRequestId: id,
        guestId: request.guestId,
        hostId: request.hostId,
        status: "open",
      },
      include: { messages: true },
    });

    return {
      id,
      status: "accepted",
      chatRoom: await this.mapRoom(room),
      adminAuditRequired: false,
    };
  }

  async rejectMatchRequest(id: string) {
    await this.prisma.matchRequest.update({
      where: { id },
      data: { status: "rejected", respondedAt: new Date() },
    });
    return {
      id,
      status: "rejected",
      chatRoom: null,
    };
  }

  async listChatRooms() {
    const rooms = await this.prisma.chatRoom.findMany({
      where: { OR: [{ guestId }, { hostId: guestId }] },
      include: { messages: { orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" },
    });
    return {
      data: await Promise.all(rooms.map((room) => this.mapRoom(room))),
      policy: "chat opens only after accepted match",
    };
  }

  async listMessages(roomId: string) {
    const room = await this.prisma.chatRoom.findUnique({
      where: { id: roomId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!room) {
      throw new NotFoundException("Chat room was not found.");
    }

    return {
      roomId: room.id,
      data: room.messages.map((message) => this.mapMessage(message)),
    };
  }

  async createChatMessage(roomId: string, body: { content: string }) {
    const content = requiredString(body.content, "content", 800);
    const moderation = await this.moderation.moderateContent(content, {
      userId: guestId,
      sourceType: "chat_message",
      sourceId: roomId,
    });
    const message = await this.prisma.message.create({
      data: {
        roomId,
        senderId: guestId,
        content: moderation.allow ? moderation.sanitizedContent : null,
        moderationStatus: moderation.allow
          ? ModerationStatus.allowed
          : moderation.adminReviewRequired
            ? ModerationStatus.pending_review
            : ModerationStatus.blocked,
        blockedReason: moderation.allow
          ? null
          : moderation.categories.join(","),
      },
    });

    return {
      roomId,
      moderation,
      message: moderation.allow
        ? {
            ...this.mapMessage(message),
            status: "sent",
          }
        : {
            id: message.id,
            moderationStatus: message.moderationStatus,
            status: "blocked_by_moderation",
            content: null,
          },
    };
  }

  async giftChatRoom(
    roomId: string,
    idempotencyKey: string,
    body: { amountCoin?: number },
  ) {
    const amountCoin = positiveInt(body.amountCoin, "amountCoin", 1);
    return this.prisma.$transaction(async (tx) => {
      const existingLedger = await tx.ledgerEvent.findUnique({
        where: { idempotencyKey },
      });
      if (existingLedger) {
        return {
          roomId,
          status: "idempotent_replay",
          provider: "mock_internal_wallet",
          ledgerEvent: this.mapLedger(existingLedger),
        };
      }

      const wallet = await this.applyWalletDelta(tx, guestId, -amountCoin, 0);
      const ledger = await tx.ledgerEvent.create({
        data: {
          userId: guestId,
          eventType: "coin_gift",
          amountCoin: -amountCoin,
          balanceAfterCoin: wallet.balanceCoin,
          lockedAfterCoin: wallet.lockedCoin,
          status: "posted",
          idempotencyKey,
          description: "Mock in-app coin gift",
          metadataJson: { roomId },
        },
      });

      return {
        roomId,
        status: "gift_recorded",
        provider: "mock_internal_wallet",
        ledgerEvent: this.mapLedger(ledger),
      };
    });
  }

  async reportChatRoom(
    roomId: string,
    body: { category?: string; content?: string },
  ) {
    const report = await this.createReport({
      targetType: "chat",
      targetId: roomId,
      targetUserId: hostId,
      category: optionalString(body.category, 64) ?? "harassment",
      content: optionalString(body.content, 500) ?? "",
    });
    return this.mapReport(report);
  }

  async blockChatRoom(roomId: string) {
    await this.prisma.chatRoom.update({
      where: { id: roomId },
      data: { status: "blocked" },
    });
    return {
      roomId,
      status: "blocked",
      furtherMessagesDisabled: true,
    };
  }

  async listBookings() {
    const bookings = await this.prisma.booking.findMany({
      where: { OR: [{ guestId }, { hostId: guestId }] },
      include: { checkins: true, room: true },
      orderBy: { createdAt: "desc" },
    });
    return {
      data: await Promise.all(
        bookings.map((booking) => this.mapBooking(booking)),
      ),
      policy: "public_place_bookings_only",
    };
  }

  async getBooking(id: string) {
    const booking = await this.getBookingOrThrow(id);
    return {
      data: await this.mapBooking(booking),
    };
  }

  async createBooking(body: {
    roomId?: string;
    hostId?: string;
    hourlyRateCoin?: number;
    durationHours?: number;
    locationLabel?: string;
    locationCategory?: string;
    publicPlaceConfirmed?: boolean;
  }) {
    if (!body.publicPlaceConfirmed) {
      throw new BadRequestException("publicPlaceConfirmed is required.");
    }

    const locationLabel = requiredString(
      body.locationLabel ?? "성수 공공 전시장 앞 카페",
      "locationLabel",
      120,
    );
    const moderation = await this.moderation.moderateContent(locationLabel, {
      userId: guestId,
      sourceType: "booking_location",
      sourceId: body.roomId ?? "room_001",
    });
    if (!moderation.allow) {
      return {
        status: "blocked_by_moderation",
        moderation,
        nextAction: "revise_public_place",
      };
    }

    const target = await this.findUserByProfileOrUserId(body.hostId ?? hostId);
    const estimate = estimateBookingCoins({
      hourlyRateCoin: positiveInt(
        body.hourlyRateCoin,
        "hourlyRateCoin",
        pricingDefaults.baseHourlyRateCoin,
      ),
      durationHours: positiveInt(body.durationHours, "durationHours", 3),
    });
    const booking = await this.prisma.booking.create({
      data: {
        roomId: optionalString(body.roomId, 64) ?? "room_001",
        guestId,
        hostId: target.id,
        startAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        endAt: new Date(
          Date.now() + (24 + estimate.durationHours) * 60 * 60 * 1000,
        ),
        locationLabel: moderation.sanitizedContent,
        locationCategory: optionalString(body.locationCategory, 32) ?? "cafe",
        publicPlaceConfirmed: true,
        hourlyRateCoin: estimate.total / estimate.durationHours,
        durationHours: estimate.durationHours,
        totalCoin: estimate.total,
        platformFeeCoin: estimate.platformFee,
        hostPayoutCoin: estimate.hostPayout,
        status: BookingStatus.pending_host_confirmation,
      },
      include: { checkins: true, room: true },
    });

    return {
      ...(await this.mapBooking(booking)),
      estimate,
      moderation,
      nextAction: "host_confirmation",
    };
  }

  async confirmBookingHost(id: string) {
    const booking = await this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.pending_guest_payment },
      include: { checkins: true, room: true },
    });

    return {
      ...(await this.mapBooking(booking)),
      nextAction: "guest_escrow_payment",
    };
  }

  async payBooking(id: string, idempotencyKey: string) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id },
        include: { checkins: true, room: true },
      });
      if (!booking) {
        throw new NotFoundException("Booking was not found.");
      }

      const existingLedger = await tx.ledgerEvent.findUnique({
        where: { idempotencyKey },
      });
      if (existingLedger) {
        return {
          id,
          status: booking.status,
          idempotentReplay: true,
          ledgerEvent: this.mapLedger(existingLedger),
          provider: "mock_internal_wallet",
        };
      }

      const payableStatuses: BookingStatus[] = [
        BookingStatus.pending_guest_payment,
        BookingStatus.pending_host_confirmation,
      ];
      if (!payableStatuses.includes(booking.status)) {
        return {
          id,
          status: booking.status,
          duplicatePrevented: true,
          ledgerEvent: null,
          provider: "mock_internal_wallet",
        };
      }

      const wallet = await this.applyWalletDelta(
        tx,
        booking.guestId,
        -booking.totalCoin,
        booking.totalCoin,
      );
      const updated = await tx.booking.update({
        where: { id },
        data: { status: BookingStatus.paid_escrow },
        include: { checkins: true, room: true },
      });
      const ledger = await tx.ledgerEvent.create({
        data: {
          userId: booking.guestId,
          relatedUserId: booking.hostId,
          bookingId: booking.id,
          eventType: "escrow_hold",
          amountCoin: -booking.totalCoin,
          balanceAfterCoin: wallet.balanceCoin,
          lockedAfterCoin: wallet.lockedCoin,
          platformFeeCoin: booking.platformFeeCoin,
          status: "posted",
          idempotencyKey,
          description: "Booking escrow hold",
          metadataJson: { publicPlaceConfirmed: booking.publicPlaceConfirmed },
        },
      });

      return {
        ...(await this.mapBooking(updated)),
        ledgerEvent: this.mapLedger(ledger),
        provider: "mock_internal_wallet",
      };
    });
  }

  async checkinBooking(
    id: string,
    body: { role?: "guest" | "host"; safetyConfirmed?: boolean },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id },
        include: { checkins: true, room: true },
      });
      if (!booking) {
        throw new NotFoundException("Booking was not found.");
      }
      const checkinStatuses: BookingStatus[] = [
        BookingStatus.paid_escrow,
        BookingStatus.checkin_pending,
        BookingStatus.active,
      ];
      if (!checkinStatuses.includes(booking.status)) {
        throw new BadRequestException(
          `Cannot check in from ${booking.status}.`,
        );
      }

      const role = body.role ?? "guest";
      const userId = role === "guest" ? booking.guestId : booking.hostId;
      const checkin = await tx.bookingCheckin.upsert({
        where: { bookingId_userId: { bookingId: id, userId } },
        update: {
          safetyConfirmed: body.safetyConfirmed ?? true,
        },
        create: {
          bookingId: id,
          userId,
          method: "mock_button",
          safetyConfirmed: body.safetyConfirmed ?? true,
        },
      });
      const checkins = await tx.bookingCheckin.findMany({
        where: { bookingId: id },
      });
      const bothCheckedIn =
        checkins.some((item) => item.userId === booking.guestId) &&
        checkins.some((item) => item.userId === booking.hostId);
      const status = bothCheckedIn
        ? BookingStatus.active
        : BookingStatus.checkin_pending;
      const updated = await tx.booking.update({
        where: { id },
        data: { status },
        include: { checkins: true, room: true },
      });

      return {
        ...(await this.mapBooking(updated)),
        checkin: {
          id: checkin.id,
          userRole: role,
          safetyConfirmed: checkin.safetyConfirmed,
          method: checkin.method,
        },
        note: bothCheckedIn
          ? "Both sides checked in; booking is active."
          : "One-sided check-in recorded; waiting for the other side.",
      };
    });
  }

  async completeBooking(id: string, idempotencyKey: string) {
    return this.releaseBookingEscrow(id, idempotencyKey, "booking_completed");
  }

  async cancelBooking(id: string) {
    const booking = await this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.cancelled },
      include: { checkins: true, room: true },
    });
    return {
      ...(await this.mapBooking(booking)),
      refundStatus: "policy_review_required",
    };
  }

  async disputeBooking(id: string, body: { reason?: string }) {
    const reason = optionalString(body.reason, 500) ?? "booking dispute";
    const booking = await this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.disputed },
      include: { checkins: true, room: true },
    });
    const report = await this.createReport({
      targetType: "booking",
      targetId: id,
      targetUserId: booking.hostId,
      category: "harassment",
      content: reason,
    });
    return {
      ...(await this.mapBooking(booking)),
      escrow: "locked_until_admin_resolution",
      report: this.mapReport(report),
    };
  }

  async requestExtension(id: string, body: { durationHours?: number }) {
    const booking = await this.getBookingOrThrow(id);
    const durationHours = positiveInt(body.durationHours, "durationHours", 1);
    const estimate = estimateBookingCoins({
      hourlyRateCoin: booking.hourlyRateCoin,
      durationHours,
    });
    const extension = await this.prisma.bookingExtension.create({
      data: {
        bookingId: id,
        requestedBy: guestId,
        durationHours,
        additionalCoin: estimate.total,
        status: "proposed",
      },
    });
    await this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.extension_pending },
    });

    return {
      id,
      status: BookingStatus.extension_pending,
      extension,
    };
  }

  async respondExtension(
    id: string,
    idempotencyKey: string,
    body: { accept?: boolean },
  ) {
    const extension = await this.prisma.bookingExtension.findFirst({
      where: { bookingId: id, status: "proposed" },
      orderBy: { createdAt: "desc" },
    });
    if (!extension) {
      throw new NotFoundException("Pending extension was not found.");
    }
    if (body.accept === false) {
      await this.prisma.bookingExtension.update({
        where: { id: extension.id },
        data: { status: "rejected", paymentStatus: "not_charged" },
      });
      await this.prisma.booking.update({
        where: { id },
        data: { status: BookingStatus.paid_escrow },
      });
      return {
        id,
        status: BookingStatus.paid_escrow,
        extension: {
          ...extension,
          status: "rejected",
          paymentStatus: "not_charged",
        },
        ledgerEvent: null,
      };
    }

    return this.prisma.$transaction(async (tx) => {
      const existingLedger = await tx.ledgerEvent.findUnique({
        where: { idempotencyKey },
      });
      if (existingLedger) {
        return {
          id,
          status: BookingStatus.active,
          extension,
          ledgerEvent: this.mapLedger(existingLedger),
          idempotentReplay: true,
        };
      }

      const wallet = await this.applyWalletDelta(
        tx,
        guestId,
        -extension.additionalCoin,
        extension.additionalCoin,
      );
      const ledger = await tx.ledgerEvent.create({
        data: {
          userId: guestId,
          bookingId: id,
          eventType: "escrow_hold",
          amountCoin: -extension.additionalCoin,
          balanceAfterCoin: wallet.balanceCoin,
          lockedAfterCoin: wallet.lockedCoin,
          status: "posted",
          idempotencyKey,
          description: "Booking extension escrow hold",
          metadataJson: { extensionId: extension.id },
        },
      });
      const updatedExtension = await tx.bookingExtension.update({
        where: { id: extension.id },
        data: {
          guestConfirmed: true,
          hostConfirmed: true,
          paymentStatus: "paid_mock",
          status: "accepted",
        },
      });
      await tx.booking.update({
        where: { id },
        data: { status: BookingStatus.active },
      });

      return {
        id,
        status: BookingStatus.active,
        extension: updatedExtension,
        ledgerEvent: this.mapLedger(ledger),
      };
    });
  }

  async wallet() {
    const wallet = await this.ensureWallet(this.prisma, guestId);
    return {
      userId: guestId,
      balanceCoin: wallet.balanceCoin,
      lockedCoin: wallet.lockedCoin,
      availableCoin: wallet.balanceCoin,
      coinToKrw: pricingDefaults.coinToKrw,
      provider: "mock_internal_wallet",
      paymentProvider: mockPaymentProvider.name,
      productionPaymentsEnabled: mockPaymentProvider.productionEnabled,
    };
  }

  async ledger() {
    const events = await this.prisma.ledgerEvent.findMany({
      where: { userId: guestId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return {
      data: events.map((event) => this.mapLedger(event)),
      appendOnly: true,
      serverAuthoritative: true,
    };
  }

  async purchaseCoins(idempotencyKey: string, body: { packageCoin: number }) {
    const amountCoin = positiveInt(body.packageCoin, "packageCoin");
    const provider = await mockPaymentProvider.createCoinTopUp({
      userId: guestId,
      amountCoin,
      idempotencyKey,
    });

    return this.prisma.$transaction(async (tx) => {
      const existingLedger = await tx.ledgerEvent.findUnique({
        where: { idempotencyKey },
      });
      if (existingLedger) {
        return {
          provider: mockPaymentProvider.name,
          productionPaymentsEnabled: mockPaymentProvider.productionEnabled,
          idempotencyKey,
          amountCoin,
          status: "idempotent_replay",
          ledgerEvent: this.mapLedger(existingLedger),
        };
      }

      await tx.payment.create({
        data: {
          userId: guestId,
          provider: mockPaymentProvider.name,
          providerPaymentId: provider.providerPaymentId,
          skuType: "coin_top_up",
          amountCurrency: amountCoin * pricingDefaults.coinToKrw,
          amountCoin,
          status: provider.status,
          receiptData: { idempotencyKey },
        },
      });
      const wallet = await this.applyWalletDelta(tx, guestId, amountCoin, 0);
      const ledger = await tx.ledgerEvent.create({
        data: {
          userId: guestId,
          eventType: "coin_purchase",
          amountCoin,
          balanceAfterCoin: wallet.balanceCoin,
          lockedAfterCoin: wallet.lockedCoin,
          currencyAmount: amountCoin * pricingDefaults.coinToKrw,
          status: "posted",
          idempotencyKey,
          description: "Mock coin purchase; no real payment captured",
          metadataJson: { provider: mockPaymentProvider.name },
        },
      });

      return {
        provider: mockPaymentProvider.name,
        productionPaymentsEnabled: mockPaymentProvider.productionEnabled,
        idempotencyKey,
        amountCoin,
        status: provider.status,
        ledgerEvent: this.mapLedger(ledger),
      };
    });
  }

  async reviews() {
    const reviews = await this.prisma.review.findMany({
      orderBy: { createdAt: "desc" },
    });
    return {
      data: reviews.map((review) => this.mapReview(review)),
      moderationRequired: true,
    };
  }

  async createReview(body: {
    bookingId?: string;
    rating: number;
    content?: string;
  }) {
    const booking = await this.getBookingOrThrow(
      body.bookingId ?? "booking_001",
    );
    const rating = positiveInt(body.rating, "rating");
    if (rating > 5) {
      throw new BadRequestException("rating must be between 1 and 5.");
    }
    const content = optionalString(body.content, 1000) ?? "";
    const moderation = await this.moderation.moderateContent(content, {
      userId: guestId,
      sourceType: "review",
      sourceId: booking.id,
    });
    const review = await this.prisma.review.upsert({
      where: {
        bookingId_reviewerId_revieweeId: {
          bookingId: booking.id,
          reviewerId: guestId,
          revieweeId: booking.hostId,
        },
      },
      update: {
        rating,
        content: moderation.allow ? moderation.sanitizedContent : null,
        reviewStatus: ReviewStatus.pending_review,
      },
      create: {
        bookingId: booking.id,
        reviewerId: guestId,
        revieweeId: booking.hostId,
        rating,
        content: moderation.allow ? moderation.sanitizedContent : null,
        visibilityRole: "admin_only_until_approved",
        reviewStatus: ReviewStatus.pending_review,
      },
    });

    return {
      ...this.mapReview(review),
      moderation,
    };
  }

  async reports() {
    const reports = await this.prisma.report.findMany({
      orderBy: { createdAt: "desc" },
    });
    return { data: reports.map((report) => this.mapReport(report)) };
  }

  async createReport(input: {
    targetType: string;
    targetId: string;
    targetUserId?: string;
    category: string;
    content?: string;
  }) {
    const content = optionalString(input.content, 500) ?? "";
    const moderation = await this.moderation.moderateContent(content, {
      userId: guestId,
      sourceType: `${input.targetType}_report`,
      sourceId: input.targetId,
    });

    return this.prisma.report.create({
      data: {
        reporterId: guestId,
        targetUserId: input.targetUserId,
        targetType: input.targetType,
        targetId: input.targetId,
        category: input.category,
        content,
        status: moderation.adminReviewRequired ? "reviewing" : "open",
      },
    });
  }

  async adminDashboard() {
    const [
      users,
      activeUsers,
      approvedHosts,
      profileReviews,
      matchRequests,
      bookings,
      reports,
      payoutPending,
      ledgerEvents,
      moderationRules,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { status: "active" } }),
      this.prisma.profile.count({
        where: {
          reviewStatus: ReviewStatus.approved,
          user: { role: UserRole.host },
        },
      }),
      this.prisma.profile.count({
        where: { reviewStatus: ReviewStatus.pending_review },
      }),
      this.prisma.matchRequest.count(),
      this.prisma.booking.count(),
      this.prisma.report.count({
        where: { status: { in: ["open", "reviewing"] } },
      }),
      this.prisma.payout.aggregate({
        where: { status: { in: ["requested", "pending_review", "blocked"] } },
        _sum: { amountCoin: true },
      }),
      this.prisma.ledgerEvent.count(),
      this.prisma.moderationRule.count({ where: { active: true } }),
    ]);

    return {
      users,
      activeUsers,
      approvedHosts,
      profileReviews,
      matchRequests,
      bookings,
      reports,
      payoutPendingCoin: payoutPending._sum.amountCoin ?? 0,
      ledgerEvents,
      moderationRules,
      mockProviders: [
        mockAgeVerificationProvider.name,
        "mock_internal_wallet",
        mockPaymentProvider.name,
        mockPayoutProvider.name,
        "mock_call_provider",
      ],
      safetyBoundary: "adult-only non-sexual public-place marketplace",
      productionProvidersEnabled: false,
    };
  }

  async adminUsers() {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      take: 100,
    });
    return {
      data: users.map((user) => ({
        id: user.id,
        role: user.role,
        status: user.status,
        ageGatePassed: user.ageGatePassed,
        riskScore: user.riskScore,
      })),
    };
  }

  async adminProfileReviews() {
    const profiles = await this.prisma.profile.findMany({
      include: { photos: true },
      orderBy: [{ reviewStatus: "desc" }, { updatedAt: "desc" }],
      take: 100,
    });
    return {
      data: profiles.map((profile) => ({
        id: `profile_review_${profile.id}`,
        profileId: profile.id,
        nickname: profile.nickname,
        reviewStatus: profile.reviewStatus,
        uploadedPhotos: profile.photos.length,
      })),
    };
  }

  async approveProfile(id: string, context?: AdminAuditContext) {
    const profileId = id.replace(/^profile_review_/, "");
    const profile = await this.prisma.profile.update({
      where: { id: profileId },
      data: {
        reviewStatus: ReviewStatus.approved,
        visibilityStatus: "public",
      },
    });
    const auditLog = await this.writeAuditLog(
      "profile_review_approved",
      "profile",
      profile.id,
      null,
      { reviewStatus: profile.reviewStatus },
      context,
    );
    return { id, reviewStatus: profile.reviewStatus, auditLog };
  }

  async rejectProfile(
    id: string,
    body: { reason?: string },
    context?: AdminAuditContext,
  ) {
    const profileId = id.replace(/^profile_review_/, "");
    const reason = requiredString(body.reason, "reason", 500);
    const profile = await this.prisma.profile.update({
      where: { id: profileId },
      data: {
        reviewStatus: ReviewStatus.rejected,
        visibilityStatus: "private",
      },
    });
    const auditLog = await this.writeAuditLog(
      "profile_review_rejected",
      "profile",
      profile.id,
      null,
      { reviewStatus: profile.reviewStatus, reason },
      context,
    );
    return { id, reviewStatus: profile.reviewStatus, reason, auditLog };
  }

  async resolveReport(
    id: string,
    body: { note?: string },
    context?: AdminAuditContext,
  ) {
    const note = requiredString(body.note, "note", 500);
    const report = await this.prisma.report.update({
      where: { id },
      data: { status: "resolved", adminNote: note, resolvedAt: new Date() },
    });
    const auditLog = await this.writeAuditLog(
      "report_resolved",
      "report",
      id,
      null,
      { status: report.status, adminNote: note },
      context,
    );
    return { ...this.mapReport(report), auditLog };
  }

  async adminBookings() {
    const bookings = await this.prisma.booking.findMany({
      include: { checkins: true, room: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return {
      data: await Promise.all(
        bookings.map((booking) => this.mapBooking(booking)),
      ),
    };
  }

  async refundBooking(
    id: string,
    idempotencyKey: string,
    body: { reason?: string },
    context?: AdminAuditContext,
  ) {
    const reason = requiredString(body.reason, "reason", 500);
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id },
        include: { checkins: true, room: true },
      });
      if (!booking) {
        throw new NotFoundException("Booking was not found.");
      }
      const existingLedger = await tx.ledgerEvent.findUnique({
        where: { idempotencyKey },
      });
      if (existingLedger) {
        return {
          ...(await this.mapBooking(booking)),
          idempotentReplay: true,
          ledgerEvent: this.mapLedger(existingLedger),
        };
      }
      const finalStatuses: BookingStatus[] = [
        BookingStatus.refunded,
        BookingStatus.completed,
      ];
      if (finalStatuses.includes(booking.status)) {
        return {
          ...(await this.mapBooking(booking)),
          duplicatePrevented: true,
          ledgerEvent: null,
        };
      }

      const heldCoin = await this.getPostedEscrowHeldCoin(
        tx,
        booking.id,
        booking.guestId,
        booking.totalCoin,
      );
      const guestWalletBefore = await this.ensureWallet(tx, booking.guestId);
      const wallet = await this.applyWalletDelta(
        tx,
        booking.guestId,
        heldCoin,
        -Math.min(heldCoin, guestWalletBefore.lockedCoin),
      );
      const updated = await tx.booking.update({
        where: { id },
        data: { status: BookingStatus.refunded },
        include: { checkins: true, room: true },
      });
      const ledger = await tx.ledgerEvent.create({
        data: {
          userId: booking.guestId,
          relatedUserId: booking.hostId,
          bookingId: booking.id,
          eventType: "refund_approved",
          amountCoin: heldCoin,
          balanceAfterCoin: wallet.balanceCoin,
          lockedAfterCoin: wallet.lockedCoin,
          status: "posted",
          idempotencyKey,
          description: "Admin approved refund",
          metadataJson: { reason },
        },
      });
      const auditLog = await tx.adminAuditLog.create({
        data: {
          adminId: context?.actorId ?? adminId,
          actorRole: context?.actorRole,
          requestId: context?.requestId,
          idempotencyKey: context?.idempotencyKey,
          action: "booking_refunded",
          targetType: "booking",
          targetId: id,
          afterJson: { ledgerEventId: ledger.id, reason },
        },
      });

      return {
        ...(await this.mapBooking(updated)),
        ledgerEvent: this.mapLedger(ledger),
        auditLog,
      };
    });
  }

  async releaseEscrowAdmin(
    id: string,
    idempotencyKey: string,
    body: { reason?: string },
    context?: AdminAuditContext,
  ) {
    const reason = requiredString(body.reason, "reason", 500);
    return this.releaseBookingEscrow(
      id,
      idempotencyKey,
      "booking_escrow_released",
      context,
      reason,
    );
  }

  async adminLedger() {
    const events = await this.prisma.ledgerEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return {
      data: events.map((event) => this.mapLedger(event)),
      appendOnly: true,
    };
  }

  async ledgerReconciliation() {
    const wallets = await this.prisma.coinWallet.findMany();
    const results = await Promise.all(
      wallets.map(async (wallet) => {
        const events = await this.prisma.ledgerEvent.findMany({
          where: { userId: wallet.userId, status: { not: "voided" } },
          orderBy: { createdAt: "asc" },
        });
        const postedEvents = events.filter(
          (event) => event.status === "posted",
        );
        const postedDelta = postedEvents.reduce(
          (sum, event) => sum + event.amountCoin,
          0,
        );
        const holdEvents = postedEvents.filter(
          (event) => event.eventType === "escrow_hold",
        );
        const bookingIds = [
          ...new Set(
            holdEvents
              .map((event) => event.bookingId)
              .filter((id): id is string => Boolean(id)),
          ),
        ];
        const [bookings, terminalEvents] =
          bookingIds.length > 0
            ? await Promise.all([
                this.prisma.booking.findMany({
                  where: { id: { in: bookingIds } },
                  select: { id: true, status: true },
                }),
                this.prisma.ledgerEvent.findMany({
                  where: {
                    bookingId: { in: bookingIds },
                    status: { in: ["posted", "pending"] },
                    OR: [
                      {
                        eventType: "refund_approved",
                        userId: wallet.userId,
                      },
                      {
                        eventType: "escrow_release",
                        relatedUserId: wallet.userId,
                      },
                    ],
                  },
                  select: { bookingId: true },
                }),
              ])
            : [[], []];
        const terminalStatuses = new Set<BookingStatus>([
          BookingStatus.completed,
          BookingStatus.refunded,
        ]);
        const terminalBookingIds = new Set(
          bookings
            .filter((booking) => terminalStatuses.has(booking.status))
            .map((booking) => booking.id),
        );
        terminalEvents.forEach((event) => {
          if (event.bookingId) {
            terminalBookingIds.add(event.bookingId);
          }
        });
        const estimatedLockedCoin = holdEvents.reduce((sum, event) => {
          if (event.bookingId && terminalBookingIds.has(event.bookingId)) {
            return sum;
          }
          return sum + Math.abs(event.amountCoin);
        }, 0);
        const latestSnapshot = [...events]
          .reverse()
          .find(
            (event) =>
              event.balanceAfterCoin != null || event.lockedAfterCoin != null,
          );
        const latestBalanceCoin = latestSnapshot?.balanceAfterCoin ?? null;
        const latestLockedCoin = latestSnapshot?.lockedAfterCoin ?? null;

        return {
          userId: wallet.userId,
          walletBalanceCoin: wallet.balanceCoin,
          walletLockedCoin: wallet.lockedCoin,
          postedDeltaCoin: postedDelta,
          latestLedgerBalanceCoin: latestBalanceCoin,
          latestLedgerLockedCoin: latestLockedCoin,
          estimatedLockedCoin,
          eventCount: events.length,
          needsReview: wallet.lockedCoin !== estimatedLockedCoin,
        };
      }),
    );

    return {
      data: results,
      needsReviewCount: results.filter((item) => item.needsReview).length,
    };
  }

  async adminPayouts() {
    const payouts = await this.prisma.payout.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return {
      data: payouts.map((payout) => ({
        id: payout.id,
        hostId: payout.userId,
        amountCoin: payout.amountCoin,
        provider: payout.provider,
        status: payout.status,
        productionPayoutEnabled: false,
      })),
    };
  }

  async adminAuditLogs({
    actorId,
    actorRole,
    action,
    targetType,
    targetId,
    from,
    to,
    limit,
  }: {
    actorId?: string;
    actorRole?: string;
    action?: string;
    targetType?: string;
    targetId?: string;
    from?: string;
    to?: string;
    limit?: number;
  } = {}) {
    const safeLimit = limit ?? 200;
    const parsedLimit = Number.isFinite(safeLimit)
      ? Math.min(Math.max(safeLimit, 1), 500)
      : 200;
    const where: Prisma.AdminAuditLogWhereInput = {};

    if (actorId?.trim()) {
      where.adminId = actorId.trim();
    }
    if (action?.trim()) {
      where.action = action.trim();
    }
    if (targetType?.trim()) {
      where.targetType = targetType.trim();
    }
    if (targetId?.trim()) {
      where.targetId = targetId.trim();
    }
    if (actorRole?.trim()) {
      where.actorRole = actorRole.trim();
    }
    if (from || to) {
      const fromDate = from ? new Date(from) : undefined;
      const toDate = to ? new Date(to) : undefined;
      if (from && Number.isNaN(fromDate?.getTime())) {
        throw new BadRequestException("from must be a valid ISO date.");
      }
      if (to && Number.isNaN(toDate?.getTime())) {
        throw new BadRequestException("to must be a valid ISO date.");
      }
      where.createdAt = {};
      if (fromDate) {
        where.createdAt.gte = fromDate;
      }
      if (toDate) {
        where.createdAt.lte = toDate;
      }
    }

    const logs = await this.prisma.adminAuditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: parsedLimit,
    });
    return { data: logs, total: logs.length };
  }

  async createModerationRule(
    body: {
      ruleType?: string;
      pattern?: string;
      severity?: string;
      action?: string;
      active?: boolean;
      reason?: string;
    },
    context?: AdminAuditContext,
  ) {
    const reason = requiredString(body.reason, "reason", 500);
    const rule = await this.prisma.moderationRule.create({
      data: {
        ruleType: requiredString(body.ruleType, "ruleType", 64),
        pattern: requiredString(body.pattern, "pattern", 300),
        severity: requiredString(body.severity, "severity", 32),
        action: requiredString(body.action, "action", 64),
        active: body.active ?? true,
      },
    });
    const auditLog = await this.writeAuditLog(
      "moderation_rule_created",
      "moderation_rule",
      rule.id,
      null,
      { ...rule, reason },
      context,
    );
    return { data: rule, auditLog };
  }

  async updateModerationRule(
    id: string,
    body: {
      ruleType?: string;
      pattern?: string;
      severity?: string;
      action?: string;
      active?: boolean;
      reason?: string;
    },
    context?: AdminAuditContext,
  ) {
    const reason = requiredString(body.reason, "reason", 500);
    const before = await this.prisma.moderationRule.findUnique({
      where: { id },
    });
    if (!before) {
      throw new NotFoundException("Moderation rule was not found.");
    }
    const rule = await this.prisma.moderationRule.update({
      where: { id },
      data: {
        ruleType: optionalString(body.ruleType, 64),
        pattern: optionalString(body.pattern, 300),
        severity: optionalString(body.severity, 32),
        action: optionalString(body.action, 64),
        active: body.active,
      },
    });
    const auditLog = await this.writeAuditLog(
      "moderation_rule_updated",
      "moderation_rule",
      rule.id,
      before,
      { ...rule, reason },
      context,
    );
    return { data: rule, auditLog };
  }

  async disableModerationRule(
    id: string,
    body: { reason?: string },
    context?: AdminAuditContext,
  ) {
    return this.updateModerationRule(
      id,
      { active: false, reason: body.reason },
      context,
    );
  }

  private async releaseBookingEscrow(
    id: string,
    idempotencyKey: string,
    auditAction: string,
    context?: AdminAuditContext,
    auditReason?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id },
        include: { checkins: true, room: true },
      });
      if (!booking) {
        throw new NotFoundException("Booking was not found.");
      }
      const releaseKey = `${idempotencyKey}:release`;
      const feeKey = `${idempotencyKey}:fee`;
      const existingRelease = await tx.ledgerEvent.findUnique({
        where: { idempotencyKey: releaseKey },
      });
      if (existingRelease) {
        return {
          ...(await this.mapBooking(booking)),
          idempotentReplay: true,
          escrow: "already_released",
          ledgerEvents: [this.mapLedger(existingRelease)],
          nextAction: "review",
        };
      }
      const finalStatuses: BookingStatus[] = [
        BookingStatus.completed,
        BookingStatus.refunded,
      ];
      if (finalStatuses.includes(booking.status)) {
        return {
          ...(await this.mapBooking(booking)),
          duplicatePrevented: true,
          escrow: "already_final",
          ledgerEvents: [],
          nextAction: "review",
        };
      }
      if (
        auditAction === "booking_completed" &&
        booking.status !== BookingStatus.active
      ) {
        throw new BadRequestException(
          "Booking must be active before completion.",
        );
      }

      const guestWalletBefore = await this.ensureWallet(tx, booking.guestId);
      const heldCoin = await this.getPostedEscrowHeldCoin(
        tx,
        booking.id,
        booking.guestId,
        booking.totalCoin,
      );
      await this.applyWalletDelta(
        tx,
        booking.guestId,
        0,
        -Math.min(heldCoin, guestWalletBefore.lockedCoin),
      );
      const hostWallet = await this.applyWalletDelta(
        tx,
        booking.hostId,
        booking.hostPayoutCoin,
        0,
      );
      const platformWallet = await this.applyWalletDelta(
        tx,
        platformId,
        booking.platformFeeCoin,
        0,
      );
      const updated = await tx.booking.update({
        where: { id },
        data: { status: BookingStatus.completed },
        include: { checkins: true, room: true },
      });
      const release = await tx.ledgerEvent.create({
        data: {
          userId: booking.hostId,
          relatedUserId: booking.guestId,
          bookingId: booking.id,
          eventType: "escrow_release",
          amountCoin: booking.hostPayoutCoin,
          balanceAfterCoin: hostWallet.balanceCoin,
          lockedAfterCoin: hostWallet.lockedCoin,
          status: "pending",
          idempotencyKey: releaseKey,
          description: "Release escrow to Host payout pending",
        },
      });
      const fee = await tx.ledgerEvent.create({
        data: {
          userId: platformId,
          relatedUserId: booking.guestId,
          bookingId: booking.id,
          eventType: "platform_fee",
          amountCoin: booking.platformFeeCoin,
          balanceAfterCoin: platformWallet.balanceCoin,
          lockedAfterCoin: platformWallet.lockedCoin,
          status: "posted",
          idempotencyKey: feeKey,
          description: "Record platform fee from completed booking",
        },
      });
      await tx.payout.upsert({
        where: { id: `payout_${booking.id}` },
        update: { status: "pending_review" },
        create: {
          id: `payout_${booking.id}`,
          userId: booking.hostId,
          amountCoin: booking.hostPayoutCoin,
          amountCurrency: booking.hostPayoutCoin * pricingDefaults.coinToKrw,
          provider: mockPayoutProvider.name,
          status: "pending_review",
        },
      });
      const auditLog = await tx.adminAuditLog.create({
        data: {
          adminId: context?.actorId ?? adminId,
          actorRole: context?.actorRole,
          requestId: context?.requestId,
          idempotencyKey: context?.idempotencyKey,
          action: auditAction,
          targetType: "booking",
          targetId: id,
          afterJson: {
            releaseLedgerEventId: release.id,
            feeLedgerEventId: fee.id,
            reason: auditReason ?? "user_completion",
          },
        },
      });

      return {
        ...(await this.mapBooking(updated)),
        escrow: "released_mock",
        ledgerEvents: [this.mapLedger(release), this.mapLedger(fee)],
        auditLog,
        nextAction: "review",
      };
    });
  }

  private async getProfileForUser(userId: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
      include: { user: true, tags: true, photos: true },
    });
    if (!profile) {
      throw new NotFoundException("Profile was not found.");
    }
    return profile;
  }

  private async findUserByProfileOrUserId(id: string) {
    const profile = await this.prisma.profile.findFirst({
      where: { OR: [{ id }, { userId: id }] },
      include: { user: true },
    });
    if (profile) {
      return profile.user;
    }
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException("User was not found.");
    }
    return user;
  }

  private async getBookingOrThrow(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { checkins: true, room: true },
    });
    if (!booking) {
      throw new NotFoundException("Booking was not found.");
    }
    return booking;
  }

  private async ensureWallet(client: Tx | PrismaService, userId: string) {
    const existing = await client.coinWallet.findUnique({ where: { userId } });
    if (existing) {
      return existing;
    }
    return client.coinWallet.create({
      data: { userId, balanceCoin: 0, lockedCoin: 0 },
    });
  }

  private async getPostedEscrowHeldCoin(
    tx: Tx,
    bookingId: string,
    userId: string,
    fallbackCoin: number,
  ) {
    const held = await tx.ledgerEvent.aggregate({
      where: {
        bookingId,
        userId,
        eventType: "escrow_hold",
        status: "posted",
      },
      _sum: { amountCoin: true },
    });
    const heldCoin = Math.abs(held._sum.amountCoin ?? 0);
    return heldCoin > 0 ? heldCoin : fallbackCoin;
  }

  private async applyWalletDelta(
    tx: Tx,
    userId: string,
    balanceDelta: number,
    lockedDelta: number,
  ) {
    const wallet = await this.ensureWallet(tx, userId);
    const nextBalance = wallet.balanceCoin + balanceDelta;
    const nextLocked = wallet.lockedCoin + lockedDelta;
    if (nextBalance < 0) {
      throw new BadRequestException("Insufficient coin balance.");
    }
    if (nextLocked < 0) {
      throw new BadRequestException("Locked coin balance cannot be negative.");
    }

    return tx.coinWallet.update({
      where: { userId },
      data: {
        balanceCoin: nextBalance,
        lockedCoin: nextLocked,
      },
    });
  }

  private async writeAuditLog(
    action: string,
    targetType: string,
    targetId: string,
    beforeJson: unknown,
    afterJson: unknown,
    context?: AdminAuditContext,
  ) {
    return this.prisma.adminAuditLog.create({
      data: {
        adminId: context?.actorId ?? adminId,
        actorRole: context?.actorRole,
        requestId: context?.requestId,
        idempotencyKey: context?.idempotencyKey,
        action,
        targetType,
        targetId,
        beforeJson:
          beforeJson == null
            ? Prisma.JsonNull
            : (sanitizeForLog(beforeJson) as Prisma.InputJsonValue),
        afterJson:
          afterJson == null
            ? Prisma.JsonNull
            : (sanitizeForLog(afterJson) as Prisma.InputJsonValue),
      },
    });
  }

  private parseRole(role?: string) {
    if (!role) {
      return UserRole.guest;
    }
    if (!["guest", "host", "both", "admin"].includes(role)) {
      throw new BadRequestException("Unsupported role.");
    }
    return role as UserRole;
  }

  private mapHostProfile(profile: ProfileWithRelations) {
    const activityTags = profile.tags
      .filter((tag) => tag.category === "activity")
      .map((tag) => tag.value);
    const personalityTags = profile.tags
      .filter((tag) => tag.category !== "activity")
      .map((tag) => tag.value);
    const photo =
      profile.photos.find(
        (item) => item.reviewStatus === ReviewStatus.approved,
      ) ?? profile.photos[0];

    return {
      id: profile.id,
      userId: profile.userId,
      nickname: profile.nickname,
      city: profile.regionCity ?? "서울",
      district: profile.jobTag ?? "공개장소",
      intro: profile.bio ?? "공개장소에서만 대화와 문화생활 동행을 진행합니다.",
      tags: [...activityTags, ...personalityTags].slice(0, 4),
      languages: profile.languages,
      activities: activityTags.length > 0 ? activityTags : profile.dateStyles,
      hourlyRateCoin: profile.hourlyRateCoin,
      matchRequestFeeCoin: profile.matchRequestFeeCoin,
      rating: 4.9,
      reviewCount: 0,
      completedBookings: 0,
      safetyBadges: ["성인 확인 mock", "사진 승인", "공개장소"],
      photoUrl: photo?.imageUrl ?? "mock-storage://profile/photo.jpg",
      faceVisibility: profile.faceVisibility,
      reviewStatus: profile.reviewStatus,
      availability: ["오늘 19:00", "토 15:00", "일 14:00"],
    };
  }

  private mapOwnProfile(profile: ProfileWithRelations) {
    return {
      id: profile.id,
      userId: profile.userId,
      nickname: profile.nickname,
      role: profile.user.role,
      ageGatePassed: profile.user.ageGatePassed,
      ageVerificationProvider: mockAgeVerificationProvider.name,
      reviewStatus: profile.reviewStatus,
      requiredPhotos: 3,
      uploadedPhotos: profile.photos.length,
      safetyAcknowledged: true,
      bio: profile.bio,
    };
  }

  private async mapMatch(request: {
    id: string;
    guestId: string;
    hostId: string;
    message40: string;
    feeCoin: number;
    status: string;
    moderationStatus: ModerationStatus;
    createdAt: Date;
  }) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId: request.hostId },
    });
    return {
      id: request.id,
      guestId: request.guestId,
      hostId: request.hostId,
      hostNickname: profile?.nickname ?? "Host",
      message40: request.message40,
      feeCoin: request.feeCoin,
      status: request.status,
      moderationStatus: request.moderationStatus,
      createdAt: request.createdAt.toISOString(),
    };
  }

  private async mapRoom(
    room: Prisma.ChatRoomGetPayload<{ include: { messages: true } }>,
  ) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId: room.hostId },
    });
    return {
      id: room.id,
      matchRequestId: room.matchRequestId,
      guestId: room.guestId,
      hostId: room.hostId,
      hostNickname: profile?.nickname ?? "Host",
      status: room.status,
      messages: room.messages.map((message) => this.mapMessage(message)),
    };
  }

  private mapMessage(message: {
    id: string;
    senderId: string;
    content: string | null;
    moderationStatus: ModerationStatus;
    createdAt: Date;
  }) {
    return {
      id: message.id,
      senderRole: message.senderId === guestId ? "guest" : "host",
      content: message.content ?? "",
      moderationStatus: message.moderationStatus,
      createdAt: message.createdAt.toISOString(),
    };
  }

  private async mapBooking(booking: BookingWithRelations) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId: booking.hostId },
    });
    return {
      id: booking.id,
      roomId: booking.roomId,
      guestId: booking.guestId,
      hostId: booking.hostId,
      hostNickname: profile?.nickname ?? "Host",
      publicPlaceConfirmed: booking.publicPlaceConfirmed,
      locationLabel: booking.locationLabel,
      locationCategory: booking.locationCategory,
      startAt: booking.startAt.toISOString(),
      endAt: booking.endAt.toISOString(),
      hourlyRateCoin: booking.hourlyRateCoin,
      durationHours: Number(booking.durationHours),
      totalCoin: booking.totalCoin,
      platformFeeCoin: booking.platformFeeCoin,
      hostPayoutCoin: booking.hostPayoutCoin,
      status: booking.status,
      checkins: booking.checkins.map((checkin) => ({
        userRole: checkin.userId === booking.guestId ? "guest" : "host",
        safetyConfirmed: checkin.safetyConfirmed,
      })),
    };
  }

  private mapLedger(event: {
    id: string;
    userId: string;
    eventType: string;
    amountCoin: number;
    balanceAfterCoin: number | null;
    lockedAfterCoin: number | null;
    status: string;
    idempotencyKey: string;
    description: string | null;
    createdAt: Date;
  }) {
    return {
      id: event.id,
      userId: event.userId,
      eventType: event.eventType,
      amountCoin: event.amountCoin,
      balanceAfterCoin: event.balanceAfterCoin,
      lockedAfterCoin: event.lockedAfterCoin,
      status: event.status,
      idempotencyKey: event.idempotencyKey,
      description: event.description ?? event.eventType,
      createdAt: event.createdAt.toISOString(),
    };
  }

  private mapReport(report: {
    id: string;
    reporterId: string;
    targetType: string;
    targetId: string;
    category: string;
    status: string;
    content: string | null;
    createdAt: Date;
  }) {
    return {
      id: report.id,
      reporterRole: report.reporterId === guestId ? "guest" : "host",
      targetType: report.targetType,
      targetId: report.targetId,
      category: report.category,
      status: report.status,
      content: report.content ?? "",
      createdAt: report.createdAt.toISOString(),
    };
  }

  private mapReview(review: {
    id: string;
    bookingId: string;
    reviewerId: string;
    rating: number;
    content: string | null;
    reviewStatus: ReviewStatus;
  }) {
    return {
      id: review.id,
      bookingId: review.bookingId,
      reviewerRole: review.reviewerId === guestId ? "guest" : "host",
      rating: review.rating,
      content: review.content ?? "",
      reviewStatus: review.reviewStatus,
    };
  }
}
