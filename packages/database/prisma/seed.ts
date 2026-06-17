import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.moderationRule.deleteMany();

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {
      role: UserRole.admin,
      ageGatePassed: true,
      birthdateVerified: true,
    },
    create: {
      id: "user_admin_001",
      email: "admin@example.com",
      role: UserRole.admin,
      ageGatePassed: true,
      birthdateVerified: true,
      wallet: { create: { balanceCoin: 0 } },
    },
  });

  const guest = await prisma.user.upsert({
    where: { email: "guest@example.com" },
    update: {
      role: UserRole.guest,
      ageGatePassed: true,
      birthdateVerified: true,
    },
    create: {
      id: "user_guest_001",
      email: "guest@example.com",
      role: UserRole.guest,
      ageGatePassed: true,
      birthdateVerified: true,
      wallet: { create: { balanceCoin: 620, lockedCoin: 300 } },
      profile: {
        create: {
          id: "profile_guest_001",
          nickname: "보현왕자",
          regionCity: "서울",
          mbti: "ENTJ",
          dateStyles: ["미식", "영화", "전시회"],
          reviewStatus: "pending_review",
          visibilityStatus: "private",
          photos: {
            create: [
              {
                imageUrl: "mock-storage://guest/photo-1.jpg",
                reviewStatus: "pending_review",
              },
              {
                imageUrl: "mock-storage://guest/photo-2.jpg",
                reviewStatus: "pending_review",
                sortOrder: 1,
              },
              {
                imageUrl: "mock-storage://guest/photo-3.jpg",
                reviewStatus: "pending_review",
                sortOrder: 2,
              },
            ],
          },
        },
      },
    },
  });

  const host = await prisma.user.upsert({
    where: { email: "host@example.com" },
    update: {
      role: UserRole.host,
      ageGatePassed: true,
      birthdateVerified: true,
    },
    create: {
      id: "user_host_001",
      email: "host@example.com",
      role: UserRole.host,
      ageGatePassed: true,
      birthdateVerified: true,
      wallet: { create: { balanceCoin: 180 } },
      profile: {
        create: {
          id: "profile_host_001",
          nickname: "하린",
          regionCity: "서울",
          mbti: "ENFP",
          nationalityType: "korean",
          languages: ["한국어", "영어"],
          faceVisibility: "public",
          hourlyRateCoin: 100,
          matchRequestFeeCoin: 3,
          reviewStatus: "approved",
          visibilityStatus: "public",
          tags: {
            create: [
              { category: "personality", value: "상냥한" },
              { category: "style", value: "차분한" },
              { category: "activity", value: "전시회" },
            ],
          },
          photos: {
            create: [
              {
                imageUrl:
                  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80",
                reviewStatus: "approved",
                faceVisibility: "public",
              },
              {
                imageUrl: "mock-storage://host/photo-2.jpg",
                reviewStatus: "approved",
                faceVisibility: "partial",
                sortOrder: 1,
              },
              {
                imageUrl: "mock-storage://host/photo-3.jpg",
                reviewStatus: "approved",
                faceVisibility: "partial",
                sortOrder: 2,
              },
            ],
          },
        },
      },
    },
  });

  await prisma.ledgerEvent.upsert({
    where: { idempotencyKey: "seed_coin_purchase_001" },
    update: {},
    create: {
      userId: guest.id,
      eventType: "coin_purchase",
      amountCoin: 1000,
      currencyAmount: 500000,
      status: "posted",
      idempotencyKey: "seed_coin_purchase_001",
      metadataJson: { provider: "mock_payment_provider" },
    },
  });

  await prisma.ledgerEvent.upsert({
    where: { idempotencyKey: "seed_match_request_001" },
    update: {},
    create: {
      userId: guest.id,
      relatedUserId: host.id,
      eventType: "coin_spend_match_request",
      amountCoin: -3,
      status: "posted",
      idempotencyKey: "seed_match_request_001",
      metadataJson: { reason: "anti_spam_fee" },
    },
  });

  const match = await prisma.matchRequest.upsert({
    where: { id: "match_001" },
    update: {
      status: "accepted",
      moderationStatus: "allowed",
    },
    create: {
      id: "match_001",
      guestId: guest.id,
      hostId: host.id,
      message40: "전시 보고 카페에서 대화하고 싶어요",
      feeCoin: 3,
      status: "accepted",
      moderationStatus: "allowed",
    },
  });

  const room = await prisma.chatRoom.upsert({
    where: { id: "room_001" },
    update: {
      status: "open",
    },
    create: {
      id: "room_001",
      matchRequestId: match.id,
      guestId: guest.id,
      hostId: host.id,
      status: "open",
      messages: {
        create: [
          {
            id: "message_001",
            senderId: guest.id,
            content: "전시 보고 카페에서 대화하고 싶어요",
            moderationStatus: "allowed",
          },
          {
            id: "message_002",
            senderId: host.id,
            content: "좋아요. 성수 전시장 근처 공개 카페로 예약해요.",
            moderationStatus: "allowed",
          },
        ],
      },
    },
  });

  const booking = await prisma.booking.upsert({
    where: { id: "booking_001" },
    update: {
      status: "paid_escrow",
    },
    create: {
      id: "booking_001",
      guestId: guest.id,
      hostId: host.id,
      roomId: room.id,
      startAt: new Date("2026-06-20T10:00:00.000Z"),
      endAt: new Date("2026-06-20T13:00:00.000Z"),
      locationLabel: "성수 공공 전시장 앞 카페",
      locationCategory: "cafe",
      publicPlaceConfirmed: true,
      hourlyRateCoin: 100,
      durationHours: 3,
      totalCoin: 300,
      platformFeeCoin: 120,
      hostPayoutCoin: 180,
      status: "paid_escrow",
      checkins: {
        create: [
          {
            userId: guest.id,
            method: "mock_button",
            safetyConfirmed: true,
          },
        ],
      },
    },
  });

  await prisma.ledgerEvent.upsert({
    where: { idempotencyKey: "seed_booking_hold_001" },
    update: {},
    create: {
      userId: guest.id,
      relatedUserId: host.id,
      bookingId: booking.id,
      eventType: "escrow_hold",
      amountCoin: -300,
      platformFeeCoin: 120,
      status: "posted",
      idempotencyKey: "seed_booking_hold_001",
      metadataJson: { publicPlaceConfirmed: true },
    },
  });

  await prisma.report.upsert({
    where: { id: "report_001" },
    update: {
      status: "open",
    },
    create: {
      id: "report_001",
      reporterId: guest.id,
      targetUserId: host.id,
      targetType: "chat",
      targetId: "message_blocked_001",
      category: "contact_exchange",
      content: "연락처 교환을 유도하는 메시지",
      status: "open",
    },
  });

  await prisma.review.upsert({
    where: {
      bookingId_reviewerId_revieweeId: {
        bookingId: booking.id,
        reviewerId: guest.id,
        revieweeId: host.id,
      },
    },
    update: {},
    create: {
      bookingId: booking.id,
      reviewerId: guest.id,
      revieweeId: host.id,
      rating: 5,
      content: "공개장소에서 안전하게 대화했습니다.",
      visibilityRole: "admin_only_until_approved",
      reviewStatus: "pending_review",
    },
  });

  await prisma.moderationRule.createMany({
    data: [
      {
        ruleType: "contact_exchange",
        pattern: "010|카톡|라인|텔레그램|인스타",
        severity: "medium",
        action: "manual_review",
      },
      {
        ruleType: "external_payment",
        pattern: "계좌|입금|현금|송금|토스",
        severity: "high",
        action: "manual_review",
      },
      {
        ruleType: "sexual_transaction",
        pattern: "성관계|조건만남|스킨십|유흥",
        severity: "critical",
        action: "account_suspension",
      },
      {
        ruleType: "private_place_request",
        pattern: "집|호텔|모텔|차 안|룸|비공개",
        severity: "high",
        action: "booking_disabled",
      },
    ],
  });

  await prisma.payout.upsert({
    where: { id: "payout_001" },
    update: {
      status: "requested",
    },
    create: {
      id: "payout_001",
      userId: host.id,
      amountCoin: 1840,
      amountCurrency: 920000,
      provider: "mock_payout_provider",
      status: "requested",
    },
  });

  await prisma.adminAuditLog.create({
    data: {
      adminId: admin.id,
      action: "seed_public_mvp",
      targetType: "project",
      targetId: booking.id,
      afterJson: {
        guestId: guest.id,
        hostId: host.id,
        bookingId: booking.id,
        providers: ["mock_age_verification", "mock_payment_provider"],
      },
    },
  });
}

main().finally(async () => {
  await prisma.$disconnect();
});
