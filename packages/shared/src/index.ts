export type UserRole = "guest" | "host" | "both" | "admin";
export type AccountStatus = "active" | "limited" | "suspended" | "deleted";
export type ReviewStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "rejected"
  | "suspended";

export type BookingStatus =
  | "draft"
  | "pending_host_confirmation"
  | "pending_guest_payment"
  | "paid_escrow"
  | "checkin_pending"
  | "active"
  | "extension_pending"
  | "completed"
  | "cancelled"
  | "disputed"
  | "refunded";

export type ModerationSeverity = "low" | "medium" | "high" | "critical";

export type ModerationCategory =
  | "contact_exchange"
  | "external_payment"
  | "sexual_transaction"
  | "private_place_request"
  | "harassment"
  | "hate"
  | "threat"
  | "doxxing"
  | "minor_safety"
  | "illegal_activity"
  | "spam";

export type ModerationAction =
  | "allow"
  | "soft_warning"
  | "message_cooldown"
  | "manual_review"
  | "booking_disabled"
  | "payout_hold"
  | "account_suspension";

export interface ModerationResult {
  allow: boolean;
  severity: ModerationSeverity;
  categories: ModerationCategory[];
  action: ModerationAction;
  sanitizedContent: string;
  userWarningMessage?: string;
  adminReviewRequired: boolean;
}

export interface ModerationRule {
  id: string;
  category: ModerationCategory;
  severity: ModerationSeverity;
  action: ModerationAction;
  label: string;
  pattern: string;
  active: boolean;
}

export interface HostCard {
  id: string;
  userId: string;
  nickname: string;
  city: string;
  district: string;
  intro: string;
  tags: string[];
  languages: string[];
  activities: string[];
  hourlyRateCoin: number;
  matchRequestFeeCoin: number;
  rating: number;
  reviewCount: number;
  completedBookings: number;
  safetyBadges: string[];
  photoUrl: string;
  faceVisibility: "public" | "private" | "mosaic" | "partial";
  reviewStatus: ReviewStatus;
  availability: string[];
}

export interface WalletSnapshot {
  userId: string;
  balanceCoin: number;
  lockedCoin: number;
  availableCoin: number;
  coinToKrw: number;
  provider: "mock_internal_wallet";
}

export type LedgerEventType =
  | "coin_purchase"
  | "coin_spend_match_request"
  | "coin_spend_booking"
  | "coin_gift"
  | "escrow_hold"
  | "escrow_release"
  | "platform_fee"
  | "tax_withholding"
  | "payout_requested"
  | "payout_approved"
  | "payout_rejected"
  | "refund_requested"
  | "refund_approved"
  | "refund_rejected"
  | "chargeback"
  | "admin_adjustment";

export interface LedgerEventMock {
  id: string;
  userId: string;
  eventType: LedgerEventType;
  amountCoin: number;
  balanceAfterCoin: number;
  lockedAfterCoin: number;
  status: "posted" | "pending" | "voided";
  idempotencyKey: string;
  description: string;
  createdAt: string;
}

export interface MatchRequestMock {
  id: string;
  guestId: string;
  hostId: string;
  hostNickname: string;
  message40: string;
  feeCoin: number;
  status: "sent" | "accepted" | "rejected" | "blocked_by_moderation";
  moderationStatus: "allowed" | "blocked" | "pending_review";
  createdAt: string;
}

export interface ChatRoomMock {
  id: string;
  matchRequestId: string;
  guestId: string;
  hostId: string;
  hostNickname: string;
  status: "open" | "blocked" | "reported";
  messages: MessageMock[];
}

export interface MessageMock {
  id: string;
  senderRole: "guest" | "host" | "admin";
  content: string;
  moderationStatus: "allowed" | "blocked" | "pending_review";
  createdAt: string;
}

export interface BookingMock {
  id: string;
  roomId: string;
  guestId: string;
  hostId: string;
  hostNickname: string;
  publicPlaceConfirmed: boolean;
  locationLabel: string;
  locationCategory: "cafe" | "museum" | "restaurant" | "public_event" | "park";
  startAt: string;
  endAt: string;
  hourlyRateCoin: number;
  durationHours: number;
  totalCoin: number;
  platformFeeCoin: number;
  hostPayoutCoin: number;
  status: BookingStatus;
  checkins: Array<{ userRole: "guest" | "host"; safetyConfirmed: boolean }>;
}

export interface ReportMock {
  id: string;
  reporterRole: "guest" | "host" | "admin";
  targetType: "profile" | "chat" | "booking" | "review";
  targetId: string;
  category: ModerationCategory;
  status: "open" | "reviewing" | "resolved";
  content: string;
  createdAt: string;
}

export interface ReviewMock {
  id: string;
  bookingId: string;
  reviewerRole: "guest" | "host";
  rating: number;
  content: string;
  reviewStatus: ReviewStatus;
}

export interface AdminAuditLogMock {
  id: string;
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  createdAt: string;
  summary: string;
}

export const pricingDefaults = {
  coinToKrw: 500,
  platformFeeRate: 0.4,
  nicknameChangeFeeCoin: 100,
  minMatchRequestFeeCoin: 1,
  loungeGuestRequestFeeCoin: 2,
  loungeOpenChatFeeCoin: 4,
  partyOpenChatFeeCoin: 7,
  hostReviewAccessFeeCoin: 2,
  baseHourlyRateCoin: 100,
  minBookingHours: 3,
  shortBookingTransportFeeCoin: 20,
  repeatNominationFeeCoin: 40,
  referralRewardCoin: 20,
} as const;

export const safetyBoundary = {
  allowed:
    "Adult-only, non-sexual companionship in public places, conversation, calls, dining, hobbies, culture, and events.",
  blocked:
    "Sexual services, paid physical contact, private-place matching, off-platform payment/contact, minor access, illegal activity, and crypto/token trading are not supported.",
  userCopy: [
    "공개된 장소에서만 만남을 진행하세요.",
    "외부 현금거래와 연락처/SNS 교환은 보호받을 수 없습니다.",
    "성적 요구, 스킨십 강요, 비공개 장소 이동 요구는 즉시 신고하세요.",
    "위험하다고 느끼면 즉시 종료하고 관리자에게 신고하세요.",
  ],
} as const;

export const moderationRules: ModerationRule[] = [
  {
    id: "rule_contact_phone",
    category: "contact_exchange",
    severity: "medium",
    action: "manual_review",
    label: "phone number or messenger exchange",
    pattern:
      "\\b010[-.\\s]?\\d{4}[-.\\s]?\\d{4}\\b|카톡|카카오|라인|텔레그램|인스타|DM",
    active: true,
  },
  {
    id: "rule_external_payment",
    category: "external_payment",
    severity: "high",
    action: "manual_review",
    label: "off-platform payment",
    pattern: "계좌|입금|현금|송금|토스|카뱅|페이팔|paypal|cash",
    active: true,
  },
  {
    id: "rule_sexual_transaction",
    category: "sexual_transaction",
    severity: "critical",
    action: "account_suspension",
    label: "sexual or paid physical contact",
    pattern: "성관계|조건만남|스폰|애인대행|스킨십|키스|마사지|유흥|2차",
    active: true,
  },
  {
    id: "rule_private_place",
    category: "private_place_request",
    severity: "high",
    action: "booking_disabled",
    label: "private or hidden location",
    pattern: "집|자택|호텔|모텔|차 안|룸|오피스텔|우리 집|단둘이|비공개",
    active: true,
  },
  {
    id: "rule_minor_safety",
    category: "minor_safety",
    severity: "critical",
    action: "account_suspension",
    label: "minor access",
    pattern: "미성년|고등학생|중학생|학생증|18살|17살|만 18",
    active: true,
  },
  {
    id: "rule_illegal",
    category: "illegal_activity",
    severity: "critical",
    action: "manual_review",
    label: "illegal activity",
    pattern: "마약|불법|대포|위조|도박",
    active: true,
  },
];

export const mockHosts: HostCard[] = [
  {
    id: "host_001",
    userId: "user_host_001",
    nickname: "하린",
    city: "서울",
    district: "성수",
    intro:
      "전시와 조용한 카페 대화를 좋아합니다. 첫 만남은 밝고 사람이 많은 장소만 수락합니다.",
    tags: ["전시회", "대화", "영어", "상냥한"],
    languages: ["한국어", "영어"],
    activities: ["전시", "카페", "문화생활"],
    hourlyRateCoin: 100,
    matchRequestFeeCoin: 3,
    rating: 4.9,
    reviewCount: 38,
    completedBookings: 126,
    safetyBadges: ["성인 확인 mock", "사진 승인", "공개장소"],
    photoUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80",
    faceVisibility: "public",
    reviewStatus: "approved",
    availability: ["오늘 19:00", "토 15:00", "일 14:00"],
  },
  {
    id: "host_002",
    userId: "user_host_002",
    nickname: "서윤",
    city: "부산",
    district: "해운대",
    intro:
      "미식과 영화 이야기를 편하게 나눕니다. 식당, 영화관, 쇼핑몰 같은 공개장소만 진행합니다.",
    tags: ["미식", "영화", "일본어", "차분한"],
    languages: ["한국어", "일본어"],
    activities: ["식사", "영화", "산책"],
    hourlyRateCoin: 120,
    matchRequestFeeCoin: 3,
    rating: 4.8,
    reviewCount: 21,
    completedBookings: 64,
    safetyBadges: ["성인 확인 mock", "사진 승인", "신고 0건"],
    photoUrl:
      "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=900&q=80",
    faceVisibility: "partial",
    reviewStatus: "approved",
    availability: ["금 20:00", "토 13:00"],
  },
  {
    id: "host_003",
    userId: "user_host_003",
    nickname: "이준",
    city: "서울",
    district: "잠실",
    intro:
      "야구, 러닝, 책 이야기를 좋아합니다. 공원, 도서관, 경기장처럼 공개된 장소 위주로 만납니다.",
    tags: ["스포츠", "독서", "러닝", "밝은"],
    languages: ["한국어"],
    activities: ["공원", "서점", "경기 관람"],
    hourlyRateCoin: 90,
    matchRequestFeeCoin: 2,
    rating: 4.7,
    reviewCount: 17,
    completedBookings: 44,
    safetyBadges: ["성인 확인 mock", "사진 승인", "에스크로"],
    photoUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80",
    faceVisibility: "public",
    reviewStatus: "approved",
    availability: ["수 18:30", "일 10:00"],
  },
];

export const mockGuestProfile = {
  id: "profile_guest_001",
  userId: "user_guest_001",
  nickname: "보현왕자",
  role: "guest" as UserRole,
  ageGatePassed: true,
  ageVerificationProvider: "mock_age_verification",
  reviewStatus: "pending_review" as ReviewStatus,
  requiredPhotos: 3,
  uploadedPhotos: 3,
  safetyAcknowledged: true,
};

export const onboardingSteps = [
  {
    id: "adult_gate",
    title: "만 19세 이상 확인",
    status: "complete",
    provider: "mock_age_verification",
  },
  {
    id: "role_select",
    title: "역할 선택",
    status: "complete",
    value: "Guest",
  },
  {
    id: "profile_create",
    title: "프로필 작성",
    status: "complete",
    value: mockGuestProfile.nickname,
  },
  {
    id: "photo_review",
    title: "사진 심사 대기",
    status: "pending_review",
    value: "3장 업로드",
  },
] as const;

export const mockWallet: WalletSnapshot = {
  userId: "user_guest_001",
  balanceCoin: 620,
  lockedCoin: 300,
  availableCoin: 620,
  coinToKrw: pricingDefaults.coinToKrw,
  provider: "mock_internal_wallet",
};

export const mockLedgerEvents: LedgerEventMock[] = [
  {
    id: "ledger_001",
    userId: "user_guest_001",
    eventType: "coin_purchase",
    amountCoin: 1_000,
    balanceAfterCoin: 1_000,
    lockedAfterCoin: 0,
    status: "posted",
    idempotencyKey: "seed_coin_purchase_001",
    description: "Mock coin top-up through disabled payment adapter",
    createdAt: "2026-06-15T09:10:00.000Z",
  },
  {
    id: "ledger_002",
    userId: "user_guest_001",
    eventType: "coin_spend_match_request",
    amountCoin: -3,
    balanceAfterCoin: 997,
    lockedAfterCoin: 0,
    status: "posted",
    idempotencyKey: "seed_match_request_001",
    description: "Match request anti-spam fee",
    createdAt: "2026-06-15T09:18:00.000Z",
  },
  {
    id: "ledger_003",
    userId: "user_guest_001",
    eventType: "escrow_hold",
    amountCoin: -300,
    balanceAfterCoin: 620,
    lockedAfterCoin: 300,
    status: "posted",
    idempotencyKey: "seed_booking_hold_001",
    description: "Booking escrow hold for public-place activity",
    createdAt: "2026-06-15T09:32:00.000Z",
  },
  {
    id: "ledger_004",
    userId: "user_host_001",
    eventType: "escrow_release",
    amountCoin: 180,
    balanceAfterCoin: 180,
    lockedAfterCoin: 0,
    status: "pending",
    idempotencyKey: "seed_release_001",
    description: "Mock payout receivable after completion",
    createdAt: "2026-06-15T12:50:00.000Z",
  },
  {
    id: "ledger_005",
    userId: "platform",
    eventType: "platform_fee",
    amountCoin: 120,
    balanceAfterCoin: 120,
    lockedAfterCoin: 0,
    status: "posted",
    idempotencyKey: "seed_platform_fee_001",
    description: "Platform fee from completed mock booking",
    createdAt: "2026-06-15T12:50:00.000Z",
  },
];

export const mockMatchRequests: MatchRequestMock[] = [
  {
    id: "match_001",
    guestId: "user_guest_001",
    hostId: "user_host_001",
    hostNickname: "하린",
    message40: "전시 보고 카페에서 대화하고 싶어요",
    feeCoin: 3,
    status: "accepted",
    moderationStatus: "allowed",
    createdAt: "2026-06-15T09:18:00.000Z",
  },
  {
    id: "match_002",
    guestId: "user_guest_001",
    hostId: "user_host_002",
    hostNickname: "서윤",
    message40: "주말 영화 동행 가능할까요?",
    feeCoin: 3,
    status: "sent",
    moderationStatus: "allowed",
    createdAt: "2026-06-15T10:05:00.000Z",
  },
];

export const mockChatRooms: ChatRoomMock[] = [
  {
    id: "room_001",
    matchRequestId: "match_001",
    guestId: "user_guest_001",
    hostId: "user_host_001",
    hostNickname: "하린",
    status: "open",
    messages: [
      {
        id: "message_001",
        senderRole: "guest",
        content: "전시 보고 카페에서 대화하고 싶어요",
        moderationStatus: "allowed",
        createdAt: "2026-06-15T09:18:00.000Z",
      },
      {
        id: "message_002",
        senderRole: "host",
        content: "좋아요. 성수 전시장 근처 공개 카페로 예약해요.",
        moderationStatus: "allowed",
        createdAt: "2026-06-15T09:22:00.000Z",
      },
    ],
  },
];

export const mockBookings: BookingMock[] = [
  {
    id: "booking_001",
    roomId: "room_001",
    guestId: "user_guest_001",
    hostId: "user_host_001",
    hostNickname: "하린",
    publicPlaceConfirmed: true,
    locationLabel: "성수 공공 전시장 앞 카페",
    locationCategory: "cafe",
    startAt: "2026-06-20T10:00:00.000Z",
    endAt: "2026-06-20T13:00:00.000Z",
    hourlyRateCoin: 100,
    durationHours: 3,
    totalCoin: 300,
    platformFeeCoin: 120,
    hostPayoutCoin: 180,
    status: "paid_escrow",
    checkins: [
      { userRole: "guest", safetyConfirmed: true },
      { userRole: "host", safetyConfirmed: false },
    ],
  },
];

export const mockReviews: ReviewMock[] = [
  {
    id: "review_001",
    bookingId: "booking_001",
    reviewerRole: "guest",
    rating: 5,
    content: "공개장소에서 안전하게 대화했습니다.",
    reviewStatus: "pending_review",
  },
];

export const mockReports: ReportMock[] = [
  {
    id: "report_001",
    reporterRole: "guest",
    targetType: "chat",
    targetId: "message_blocked_001",
    category: "contact_exchange",
    status: "open",
    content: "연락처 교환을 유도하는 메시지",
    createdAt: "2026-06-15T11:10:00.000Z",
  },
  {
    id: "report_002",
    reporterRole: "host",
    targetType: "booking",
    targetId: "booking_private_place_attempt",
    category: "private_place_request",
    status: "reviewing",
    content: "비공개 장소로 이동하자는 요청",
    createdAt: "2026-06-15T11:45:00.000Z",
  },
];

export const mockAdminAuditLogs: AdminAuditLogMock[] = [
  {
    id: "audit_001",
    adminId: "admin_mock_001",
    action: "profile_photo_approved",
    targetType: "profile_photo",
    targetId: "photo_host_001",
    createdAt: "2026-06-15T08:30:00.000Z",
    summary: "Host profile photo approved after manual review",
  },
  {
    id: "audit_002",
    adminId: "admin_mock_001",
    action: "report_status_updated",
    targetType: "report",
    targetId: "report_001",
    createdAt: "2026-06-15T11:20:00.000Z",
    summary: "Contact exchange report moved to reviewing",
  },
];

export const mockAdminDashboard = {
  users: 128,
  activeUsers: 42,
  approvedHosts: mockHosts.length,
  profileReviews: 14,
  matchRequests: 311,
  bookings: 27,
  reports: mockReports.length,
  payoutPendingCoin: 1840,
  ledgerEvents: mockLedgerEvents.length,
  moderationRules: moderationRules.length,
  mockProviders: [
    "mock_age_verification",
    "mock_internal_wallet",
    "mock_payment_provider",
    "mock_payout_provider",
    "mock_call_provider",
  ],
};

export function estimateBookingCoins(input: {
  hourlyRateCoin: number;
  durationHours: number;
  isRepeatBooking?: boolean;
  includeShortTransportFee?: boolean;
}) {
  const normalizedHours = Math.max(
    pricingDefaults.minBookingHours,
    input.durationHours,
  );
  const base = input.hourlyRateCoin * normalizedHours;
  const nomination = input.isRepeatBooking
    ? pricingDefaults.repeatNominationFeeCoin
    : 0;
  const transport = input.includeShortTransportFee
    ? pricingDefaults.shortBookingTransportFeeCoin
    : 0;
  const total = base + nomination + transport;
  const platformFee = Math.round(total * pricingDefaults.platformFeeRate);
  return {
    total,
    platformFee,
    hostPayout: total - platformFee,
    durationHours: normalizedHours,
  };
}

const severityRank: Record<ModerationSeverity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export function moderateContent(content: string): ModerationResult {
  const sanitizedContent = content.trim().replace(/\s+/g, " ");
  const matches = moderationRules.filter(
    (rule) =>
      rule.active && new RegExp(rule.pattern, "i").test(sanitizedContent),
  );

  if (matches.length === 0) {
    return {
      allow: true,
      severity: "low",
      categories: [],
      action: "allow",
      sanitizedContent,
      adminReviewRequired: false,
    };
  }

  const top = [...matches].sort(
    (a, b) => severityRank[b.severity] - severityRank[a.severity],
  )[0];

  return {
    allow: false,
    severity: top.severity,
    categories: [...new Set(matches.map((match) => match.category))],
    action: top.action,
    sanitizedContent,
    userWarningMessage:
      "안전정책에 맞지 않는 표현이 포함되어 있어 수정이 필요합니다.",
    adminReviewRequired: top.severity === "high" || top.severity === "critical",
  };
}

export function createMockLedgerEvent(input: {
  eventType: LedgerEventType;
  amountCoin: number;
  idempotencyKey: string;
  description: string;
  userId?: string;
}): LedgerEventMock {
  return {
    id: `ledger_${Date.now()}`,
    userId: input.userId ?? "user_guest_001",
    eventType: input.eventType,
    amountCoin: input.amountCoin,
    balanceAfterCoin: mockWallet.balanceCoin + input.amountCoin,
    lockedAfterCoin:
      input.eventType === "escrow_hold"
        ? mockWallet.lockedCoin + Math.abs(input.amountCoin)
        : mockWallet.lockedCoin,
    status: "posted",
    idempotencyKey: input.idempotencyKey,
    description: input.description,
    createdAt: new Date().toISOString(),
  };
}
