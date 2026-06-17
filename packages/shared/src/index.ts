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

export interface ModerationResult {
  allow: boolean;
  severity: ModerationSeverity;
  categories: ModerationCategory[];
  sanitizedContent: string;
  userWarningMessage?: string;
  adminReviewRequired: boolean;
}

export interface HostCard {
  id: string;
  nickname: string;
  city: string;
  tags: string[];
  hourlyRateCoin: number;
  rating: number;
  reviewCount: number;
  safetyBadges: string[];
  photoUrl: string;
  faceVisibility: "public" | "private" | "mosaic" | "partial";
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
  referralRewardCoin: 20
} as const;

export const mockHosts: HostCard[] = [
  {
    id: "host_001",
    nickname: "하린",
    city: "서울",
    tags: ["전시회", "대화", "영어", "상냥한"],
    hourlyRateCoin: 100,
    rating: 4.9,
    reviewCount: 38,
    safetyBadges: ["성인 인증", "사진 승인", "공개장소"],
    photoUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80",
    faceVisibility: "public"
  },
  {
    id: "host_002",
    nickname: "서윤",
    city: "부산",
    tags: ["미식", "영화", "일본어", "차분한"],
    hourlyRateCoin: 120,
    rating: 4.8,
    reviewCount: 21,
    safetyBadges: ["성인 인증", "사진 승인", "신고 0건"],
    photoUrl:
      "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=900&q=80",
    faceVisibility: "partial"
  }
];

export function estimateBookingCoins(input: {
  hourlyRateCoin: number;
  durationHours: number;
  isRepeatBooking?: boolean;
  includeShortTransportFee?: boolean;
}) {
  const base = input.hourlyRateCoin * input.durationHours;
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
    hostPayout: total - platformFee
  };
}

