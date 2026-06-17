import {
  estimateBookingCoins,
  mockBookings,
  mockChatRooms,
  mockGuestProfile,
  mockHosts,
  mockLedgerEvents,
  mockMatchRequests,
  mockWallet,
  moderateContent,
  onboardingSteps,
  safetyBoundary,
} from "@companion/shared";
import {
  BadgeCheck,
  Bell,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Flag,
  Heart,
  MessageCircle,
  ShieldAlert,
  Star,
  UserRoundCheck,
  Wallet,
  X,
} from "lucide-react-native";
import { useMemo, useState, type ComponentType, type ReactNode } from "react";
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type FlowStep =
  | "discover"
  | "onboarding"
  | "detail"
  | "match"
  | "chat"
  | "booking"
  | "wallet"
  | "review";

const host = mockHosts[0];
const activeBooking = mockBookings[0];
const room = mockChatRooms[0];
type IconProps = { size?: number; color?: string; fill?: string };
const BadgeCheckIcon = BadgeCheck as ComponentType<IconProps>;
const BellIcon = Bell as ComponentType<IconProps>;
const CalendarCheckIcon = CalendarCheck as ComponentType<IconProps>;
const CheckIcon = Check as ComponentType<IconProps>;
const CheckCircle2Icon = CheckCircle2 as ComponentType<IconProps>;
const ChevronRightIcon = ChevronRight as ComponentType<IconProps>;
const CircleDollarSignIcon = CircleDollarSign as ComponentType<IconProps>;
const FlagIcon = Flag as ComponentType<IconProps>;
const HeartIcon = Heart as ComponentType<IconProps>;
const MessageCircleIcon = MessageCircle as ComponentType<IconProps>;
const ShieldAlertIcon = ShieldAlert as ComponentType<IconProps>;
const StarIcon = Star as ComponentType<IconProps>;
const UserRoundCheckIcon = UserRoundCheck as ComponentType<IconProps>;
const WalletIcon = Wallet as ComponentType<IconProps>;
const XIcon = X as ComponentType<IconProps>;

export function TrustSwipeHome() {
  const [step, setStep] = useState<FlowStep>("discover");
  const [matchMessage, setMatchMessage] = useState(
    "전시 보고 카페에서 대화하고 싶어요",
  );
  const [chatMessage, setChatMessage] = useState(
    "성수 전시장 근처 공개 카페 괜찮아요",
  );
  const [guestCheckedIn, setGuestCheckedIn] = useState(false);
  const [hostCheckedIn, setHostCheckedIn] = useState(false);
  const [bookingStatus, setBookingStatus] = useState(activeBooking.status);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const matchModeration = useMemo(
    () => moderateContent(matchMessage),
    [matchMessage],
  );
  const chatModeration = useMemo(
    () => moderateContent(chatMessage),
    [chatMessage],
  );
  const bookingEstimate = estimateBookingCoins({
    hourlyRateCoin: host.hourlyRateCoin,
    durationHours: 3,
  });

  const flowTabs: Array<{ id: FlowStep; label: string }> = [
    { id: "discover", label: "홈" },
    { id: "chat", label: "채팅" },
    { id: "booking", label: "예약" },
    { id: "wallet", label: "지갑" },
  ];

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.eyebrow}>Companion MVP</Text>
          <Text style={styles.title}>공개장소 동행</Text>
        </View>
        <View style={styles.iconRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="wallet"
            onPress={() => setStep("wallet")}
            style={styles.iconButton}
          >
            <WalletIcon size={20} color="#111827" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="notifications"
            style={styles.iconButton}
          >
            <BellIcon size={20} color="#111827" />
          </Pressable>
        </View>
      </View>

      <View style={styles.tabRow}>
        {flowTabs.map((tab) => (
          <Pressable
            accessibilityRole="button"
            key={tab.id}
            onPress={() => setStep(tab.id)}
            style={[styles.tab, step === tab.id && styles.tabActive]}
          >
            <Text
              style={[styles.tabText, step === tab.id && styles.tabTextActive]}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {step === "discover" && (
          <DiscoverScreen
            onOpenDetail={() => setStep("detail")}
            onOpenOnboarding={() => setStep("onboarding")}
            onOpenWallet={() => setStep("wallet")}
          />
        )}

        {step === "onboarding" && (
          <OnboardingScreen onComplete={() => setStep("discover")} />
        )}

        {step === "detail" && (
          <DetailScreen
            onBack={() => setStep("discover")}
            onMatch={() => setStep("match")}
          />
        )}

        {step === "match" && (
          <MatchScreen
            message={matchMessage}
            moderation={matchModeration}
            onChangeMessage={setMatchMessage}
            onBack={() => setStep("detail")}
            onSend={() => {
              if (matchModeration.allow) {
                setStep("chat");
              }
            }}
          />
        )}

        {step === "chat" && (
          <ChatScreen
            message={chatMessage}
            moderation={chatModeration}
            onChangeMessage={setChatMessage}
            onReport={() => setChatMessage("카톡으로 계좌 보내면 되나요")}
            onBook={() => setStep("booking")}
          />
        )}

        {step === "booking" && (
          <BookingScreen
            estimate={bookingEstimate}
            guestCheckedIn={guestCheckedIn}
            hostCheckedIn={hostCheckedIn}
            status={bookingStatus}
            onPay={() => setBookingStatus("paid_escrow")}
            onGuestCheckIn={() => {
              setGuestCheckedIn(true);
              setBookingStatus(hostCheckedIn ? "active" : "checkin_pending");
            }}
            onHostCheckIn={() => {
              setHostCheckedIn(true);
              setBookingStatus(guestCheckedIn ? "active" : "checkin_pending");
            }}
            onComplete={() => {
              setBookingStatus("completed");
              setStep("review");
            }}
          />
        )}

        {step === "wallet" && (
          <WalletScreen onBack={() => setStep("discover")} />
        )}

        {step === "review" && (
          <ReviewScreen
            submitted={reviewSubmitted}
            onSubmit={() => setReviewSubmitted(true)}
            onDone={() => setStep("discover")}
          />
        )}
      </ScrollView>
    </View>
  );
}

function DiscoverScreen({
  onOpenDetail,
  onOpenOnboarding,
  onOpenWallet,
}: {
  onOpenDetail: () => void;
  onOpenOnboarding: () => void;
  onOpenWallet: () => void;
}) {
  return (
    <>
      <View style={styles.walletStrip}>
        <Pressable
          accessibilityRole="button"
          onPress={onOpenWallet}
          style={styles.walletCopy}
        >
          <Text style={styles.stripLabel}>사용 가능 코인</Text>
          <Text style={styles.stripValue}>{mockWallet.availableCoin}코인</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onOpenOnboarding}
          style={styles.filterButton}
        >
          <UserRoundCheckIcon size={18} color="#0F766E" />
          <Text style={styles.filterText}>온보딩</Text>
        </Pressable>
      </View>

      <ImageBackground
        source={{ uri: host.photoUrl }}
        imageStyle={styles.cardImage}
        style={styles.card}
      >
        <View style={styles.cardOverlay} />
        <View style={styles.badgeRow}>
          {host.safetyBadges.map((badge) => (
            <View key={badge} style={styles.badge}>
              <CheckCircle2Icon size={13} color="#0F766E" />
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ))}
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.hostName}>{host.nickname}</Text>
          <Text style={styles.hostMeta}>
            {host.city} {host.district} · {host.rating.toFixed(1)}점 · 후기{" "}
            {host.reviewCount}개
          </Text>
          <View style={styles.tagRow}>
            {host.tags.map((tag) => (
              <Text key={tag} style={styles.tag}>
                {tag}
              </Text>
            ))}
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{host.hourlyRateCoin}코인 / 시간</Text>
            <Text style={styles.priceSub}>최소 3시간 · 에스크로 보호</Text>
          </View>
        </View>
      </ImageBackground>

      <View style={styles.actionRow}>
        <Pressable
          accessibilityLabel="pass host"
          accessibilityRole="button"
          style={[styles.roundAction, styles.passAction]}
        >
          <XIcon size={28} color="#475569" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onOpenDetail}
          style={[styles.primaryAction]}
        >
          <Text style={styles.primaryActionText}>프로필 보기</Text>
          <ChevronRightIcon size={18} color="#FFFFFF" />
        </Pressable>
        <Pressable
          accessibilityLabel="like host"
          accessibilityRole="button"
          style={[styles.roundAction, styles.likeAction]}
        >
          <HeartIcon size={28} color="#E11D48" />
        </Pressable>
      </View>

      <SafetyPanel />
    </>
  );
}

function OnboardingScreen({ onComplete }: { onComplete: () => void }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.eyebrow}>온보딩</Text>
        <Text style={styles.sectionTitle}>성인 확인과 프로필 심사</Text>
      </View>
      {onboardingSteps.map((item) => (
        <View key={item.id} style={styles.listRow}>
          <View style={styles.statusIcon}>
            {item.status === "complete" ? (
              <CheckIcon size={16} color="#0F766E" />
            ) : (
              <ShieldAlertIcon size={16} color="#B45309" />
            )}
          </View>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle}>{item.title}</Text>
            <Text style={styles.rowMeta}>
              {"value" in item ? item.value : item.provider}
            </Text>
          </View>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      ))}
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>사진 심사 대기</Text>
        <Text style={styles.noticeText}>
          {mockGuestProfile.uploadedPhotos}장 업로드 완료. 승인 전에는
          discovery에 노출되지 않습니다.
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onComplete}
        style={styles.fullButton}
      >
        <Text style={styles.fullButtonText}>홈으로 돌아가기</Text>
      </Pressable>
    </View>
  );
}

function DetailScreen({
  onBack,
  onMatch,
}: {
  onBack: () => void;
  onMatch: () => void;
}) {
  return (
    <View style={styles.section}>
      <Pressable accessibilityRole="button" onPress={onBack}>
        <Text style={styles.linkText}>홈으로</Text>
      </Pressable>
      <ImageBackground
        source={{ uri: host.photoUrl }}
        imageStyle={styles.detailImage}
        style={styles.detailMedia}
      />
      <View style={styles.sectionHeader}>
        <Text style={styles.eyebrow}>프로필 상세</Text>
        <Text style={styles.sectionTitle}>
          {host.nickname} · {host.city} {host.district}
        </Text>
        <Text style={styles.bodyText}>{host.intro}</Text>
      </View>
      <View style={styles.gridTwo}>
        <Metric
          icon={<StarIcon size={17} color="#2563EB" />}
          label="평점"
          value={`${host.rating}`}
        />
        <Metric
          icon={<CalendarCheckIcon size={17} color="#2563EB" />}
          label="완료 예약"
          value={`${host.completedBookings}`}
        />
      </View>
      <View style={styles.listGroup}>
        <Text style={styles.groupTitle}>가능한 공개장소 활동</Text>
        {host.activities.map((activity) => (
          <View key={activity} style={styles.compactRow}>
            <BadgeCheckIcon size={16} color="#0F766E" />
            <Text style={styles.compactText}>{activity}</Text>
          </View>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onMatch}
        style={styles.fullButton}
      >
        <Text style={styles.fullButtonText}>매칭 신청하기</Text>
      </Pressable>
    </View>
  );
}

function MatchScreen({
  message,
  moderation,
  onChangeMessage,
  onBack,
  onSend,
}: {
  message: string;
  moderation: ReturnType<typeof moderateContent>;
  onChangeMessage: (message: string) => void;
  onBack: () => void;
  onSend: () => void;
}) {
  return (
    <View style={styles.section}>
      <Pressable accessibilityRole="button" onPress={onBack}>
        <Text style={styles.linkText}>상세로</Text>
      </Pressable>
      <View style={styles.sectionHeader}>
        <Text style={styles.eyebrow}>매칭 신청</Text>
        <Text style={styles.sectionTitle}>40자 메시지와 신청비</Text>
      </View>
      <TextInput
        maxLength={40}
        onChangeText={onChangeMessage}
        style={styles.textInput}
        value={message}
      />
      <Text style={styles.helperText}>{message.length}/40자</Text>
      <PolicyResult moderation={moderation} />
      <View style={styles.listRow}>
        <CircleDollarSignIcon size={18} color="#0F766E" />
        <View style={styles.rowCopy}>
          <Text style={styles.rowTitle}>
            {host.matchRequestFeeCoin}코인 차감
          </Text>
          <Text style={styles.rowMeta}>서버 기준 ledger event로 기록</Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={!moderation.allow}
        onPress={onSend}
        style={[styles.fullButton, !moderation.allow && styles.buttonDisabled]}
      >
        <Text style={styles.fullButtonText}>
          {moderation.allow ? "신청 보내고 채팅 열기" : "정책 위반 수정 필요"}
        </Text>
      </Pressable>
      <Text style={styles.subtleText}>
        최근 신청: {mockMatchRequests[0].message40}
      </Text>
    </View>
  );
}

function ChatScreen({
  message,
  moderation,
  onChangeMessage,
  onReport,
  onBook,
}: {
  message: string;
  moderation: ReturnType<typeof moderateContent>;
  onChangeMessage: (message: string) => void;
  onReport: () => void;
  onBook: () => void;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.eyebrow}>채팅방</Text>
        <Text style={styles.sectionTitle}>{room.hostNickname}님과 대화</Text>
      </View>
      {room.messages.map((item) => (
        <View
          key={item.id}
          style={[
            styles.messageBubble,
            item.senderRole === "guest" && styles.messageBubbleMine,
          ]}
        >
          <Text style={styles.messageRole}>{item.senderRole}</Text>
          <Text style={styles.messageText}>{item.content}</Text>
        </View>
      ))}
      <TextInput
        onChangeText={onChangeMessage}
        style={styles.textInput}
        value={message}
      />
      <PolicyResult moderation={moderation} />
      <View style={styles.buttonRow}>
        <Pressable
          accessibilityRole="button"
          onPress={onReport}
          style={styles.secondaryButton}
        >
          <FlagIcon size={17} color="#0F766E" />
          <Text style={styles.secondaryButtonText}>위반 예시</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onBook}
          style={styles.primaryButton}
        >
          <CalendarCheckIcon size={17} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>예약 만들기</Text>
        </Pressable>
      </View>
    </View>
  );
}

function BookingScreen({
  estimate,
  guestCheckedIn,
  hostCheckedIn,
  status,
  onPay,
  onGuestCheckIn,
  onHostCheckIn,
  onComplete,
}: {
  estimate: ReturnType<typeof estimateBookingCoins>;
  guestCheckedIn: boolean;
  hostCheckedIn: boolean;
  status: string;
  onPay: () => void;
  onGuestCheckIn: () => void;
  onHostCheckIn: () => void;
  onComplete: () => void;
}) {
  const canComplete = status === "active" || (guestCheckedIn && hostCheckedIn);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.eyebrow}>예약</Text>
        <Text style={styles.sectionTitle}>공개장소 에스크로 예약</Text>
      </View>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>{activeBooking.locationLabel}</Text>
        <Text style={styles.noticeText}>
          {estimate.durationHours}시간 · 총 {estimate.total}코인 · Host 수령{" "}
          {estimate.hostPayout}코인 · 플랫폼 수수료 {estimate.platformFee}코인
        </Text>
      </View>
      <View style={styles.timeline}>
        <TimelineItem label="Host 확인" complete />
        <TimelineItem
          label="Guest 선결제"
          complete={status !== "pending_guest_payment"}
        />
        <TimelineItem label="Guest 체크인" complete={guestCheckedIn} />
        <TimelineItem label="Host 체크인" complete={hostCheckedIn} />
        <TimelineItem label="종료/후기" complete={status === "completed"} />
      </View>
      <View style={styles.buttonRow}>
        <Pressable
          accessibilityRole="button"
          onPress={onPay}
          style={styles.secondaryButton}
        >
          <WalletIcon size={17} color="#0F766E" />
          <Text style={styles.secondaryButtonText}>에스크로 결제</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onGuestCheckIn}
          style={styles.secondaryButton}
        >
          <CheckIcon size={17} color="#0F766E" />
          <Text style={styles.secondaryButtonText}>Guest 체크인</Text>
        </Pressable>
      </View>
      <View style={styles.buttonRow}>
        <Pressable
          accessibilityRole="button"
          onPress={onHostCheckIn}
          style={styles.secondaryButton}
        >
          <CheckIcon size={17} color="#0F766E" />
          <Text style={styles.secondaryButtonText}>Host 체크인</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={!canComplete}
          onPress={onComplete}
          style={[styles.primaryButton, !canComplete && styles.buttonDisabled]}
        >
          <Text style={styles.primaryButtonText}>종료하고 후기</Text>
        </Pressable>
      </View>
      <Text style={styles.subtleText}>현재 상태: {status}</Text>
    </View>
  );
}

function WalletScreen({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.section}>
      <Pressable accessibilityRole="button" onPress={onBack}>
        <Text style={styles.linkText}>홈으로</Text>
      </Pressable>
      <View style={styles.sectionHeader}>
        <Text style={styles.eyebrow}>지갑</Text>
        <Text style={styles.sectionTitle}>내부 선불 코인</Text>
      </View>
      <View style={styles.gridTwo}>
        <Metric
          icon={<WalletIcon size={17} color="#2563EB" />}
          label="사용 가능"
          value={`${mockWallet.availableCoin}`}
        />
        <Metric
          icon={<ShieldAlertIcon size={17} color="#2563EB" />}
          label="에스크로 잠김"
          value={`${mockWallet.lockedCoin}`}
        />
      </View>
      <View style={styles.listGroup}>
        <Text style={styles.groupTitle}>원장</Text>
        {mockLedgerEvents.slice(0, 4).map((event) => (
          <View key={event.id} style={styles.listRow}>
            <CircleDollarSignIcon size={18} color="#0F766E" />
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>{event.eventType}</Text>
              <Text style={styles.rowMeta}>{event.description}</Text>
            </View>
            <Text
              style={
                event.amountCoin < 0 ? styles.negativeCoin : styles.positiveCoin
              }
            >
              {event.amountCoin > 0 ? "+" : ""}
              {event.amountCoin}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function ReviewScreen({
  submitted,
  onSubmit,
  onDone,
}: {
  submitted: boolean;
  onSubmit: () => void;
  onDone: () => void;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.eyebrow}>후기</Text>
        <Text style={styles.sectionTitle}>예약 종료 후 심사 대기</Text>
      </View>
      <View style={styles.ratingRow}>
        {[1, 2, 3, 4, 5].map((item) => (
          <StarIcon key={item} fill="#F59E0B" size={28} color="#F59E0B" />
        ))}
      </View>
      <TextInput
        editable={!submitted}
        multiline
        style={[styles.textInput, styles.reviewInput]}
        value="공개장소에서 안전하게 대화했습니다."
      />
      <Pressable
        accessibilityRole="button"
        onPress={submitted ? onDone : onSubmit}
        style={styles.fullButton}
      >
        <Text style={styles.fullButtonText}>
          {submitted ? "완료된 홈으로" : "후기 제출"}
        </Text>
      </Pressable>
      <Text style={styles.subtleText}>
        {submitted
          ? "reviewStatus: pending_review"
          : "후기는 moderation 후 노출됩니다."}
      </Text>
    </View>
  );
}

function PolicyResult({
  moderation,
}: {
  moderation: ReturnType<typeof moderateContent>;
}) {
  return (
    <View
      style={[styles.policyBox, !moderation.allow && styles.policyBoxBlocked]}
    >
      <ShieldAlertIcon
        size={18}
        color={moderation.allow ? "#0F766E" : "#B91C1C"}
      />
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>
          {moderation.allow ? "정책 통과" : "moderation 차단"}
        </Text>
        <Text style={styles.rowMeta}>
          {moderation.allow
            ? "서버 전송 가능"
            : `${moderation.categories.join(", ")} · ${moderation.action}`}
        </Text>
      </View>
    </View>
  );
}

function SafetyPanel() {
  return (
    <View style={styles.safetyPanel}>
      <View style={styles.safetyIcon}>
        <ShieldAlertIcon size={18} color="#2563EB" />
      </View>
      <View style={styles.safetyCopy}>
        <Text style={styles.safetyTitle}>공개장소 전용</Text>
        <Text style={styles.safetyText}>{safetyBoundary.userCopy[1]}</Text>
      </View>
      <MessageCircleIcon size={20} color="#334155" />
    </View>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.metric}>
      {icon}
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

function TimelineItem({
  label,
  complete,
}: {
  label: string;
  complete: boolean;
}) {
  return (
    <View style={styles.compactRow}>
      <View style={[styles.dot, complete && styles.dotComplete]} />
      <Text style={styles.compactText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "#F7FAFC",
    flex: 1,
  },
  container: {
    gap: 16,
    padding: 18,
    paddingBottom: 30,
  },
  topBar: {
    alignItems: "center",
    backgroundColor: "#F7FAFC",
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 18,
    paddingBottom: 10,
  },
  eyebrow: {
    color: "#0F766E",
    fontSize: 12,
    fontWeight: "700",
  },
  title: {
    color: "#111827",
    fontSize: 25,
    fontWeight: "800",
    marginTop: 3,
  },
  iconRow: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
    borderRadius: 8,
    borderWidth: 1,
    height: 42,
    justifyContent: "center",
    width: 42,
  },
  tabRow: {
    backgroundColor: "#F7FAFC",
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  tab: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    minHeight: 38,
    justifyContent: "center",
  },
  tabActive: {
    backgroundColor: "#0F766E",
    borderColor: "#0F766E",
  },
  tabText: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "800",
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  walletStrip: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
  },
  walletCopy: {
    flex: 1,
  },
  stripLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
  },
  stripValue: {
    color: "#111827",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 3,
  },
  filterButton: {
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderRadius: 8,
    flexDirection: "row",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 12,
  },
  filterText: {
    color: "#0F766E",
    fontSize: 14,
    fontWeight: "800",
  },
  card: {
    borderRadius: 8,
    height: 468,
    justifyContent: "space-between",
    overflow: "hidden",
    padding: 16,
  },
  cardImage: {
    borderRadius: 8,
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15, 23, 42, 0.24)",
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  badge: {
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderRadius: 8,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  badgeText: {
    color: "#0F172A",
    fontSize: 12,
    fontWeight: "800",
  },
  cardContent: {
    gap: 10,
  },
  hostName: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "900",
  },
  hostMeta: {
    color: "#E2E8F0",
    fontSize: 14,
    fontWeight: "700",
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tag: {
    backgroundColor: "rgba(255,255,255,0.88)",
    borderRadius: 8,
    color: "#111827",
    fontSize: 12,
    fontWeight: "800",
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  priceRow: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 8,
    padding: 12,
  },
  price: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "900",
  },
  priceSub: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 3,
  },
  actionRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
  },
  roundAction: {
    alignItems: "center",
    borderRadius: 999,
    height: 54,
    justifyContent: "center",
    width: 54,
  },
  passAction: {
    backgroundColor: "#F1F5F9",
  },
  likeAction: {
    backgroundColor: "#FFE4E6",
  },
  primaryAction: {
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 8,
    flexDirection: "row",
    gap: 6,
    minHeight: 48,
    paddingHorizontal: 18,
  },
  primaryActionText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "900",
  },
  safetyPanel: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#DDE7F0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    padding: 14,
  },
  safetyIcon: {
    alignItems: "center",
    backgroundColor: "#DBEAFE",
    borderRadius: 8,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  safetyCopy: {
    flex: 1,
  },
  safetyTitle: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "900",
  },
  safetyText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 17,
    marginTop: 2,
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderColor: "#DDE7F0",
    borderRadius: 8,
    borderWidth: 1,
    gap: 14,
    padding: 16,
  },
  sectionHeader: {
    gap: 5,
  },
  sectionTitle: {
    color: "#111827",
    fontSize: 22,
    fontWeight: "900",
  },
  bodyText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 21,
  },
  detailMedia: {
    borderRadius: 8,
    height: 210,
    overflow: "hidden",
  },
  detailImage: {
    borderRadius: 8,
  },
  gridTwo: {
    flexDirection: "row",
    gap: 10,
  },
  metric: {
    backgroundColor: "#F8FAFC",
    borderColor: "#E5E7EB",
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    gap: 7,
    padding: 12,
  },
  metricLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "800",
  },
  metricValue: {
    color: "#111827",
    fontSize: 20,
    fontWeight: "900",
  },
  listGroup: {
    borderColor: "#E5E7EB",
    borderRadius: 8,
    borderWidth: 1,
    gap: 10,
    padding: 12,
  },
  groupTitle: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "900",
  },
  compactRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  compactText: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "700",
  },
  linkText: {
    color: "#0F766E",
    fontSize: 13,
    fontWeight: "900",
  },
  fullButton: {
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 8,
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  fullButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "900",
  },
  buttonDisabled: {
    backgroundColor: "#94A3B8",
  },
  textInput: {
    backgroundColor: "#F8FAFC",
    borderColor: "#CBD5E1",
    borderRadius: 8,
    borderWidth: 1,
    color: "#111827",
    fontSize: 15,
    fontWeight: "700",
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  helperText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
    textAlign: "right",
  },
  policyBox: {
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderColor: "#A7F3D0",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    padding: 12,
  },
  policyBoxBlocked: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  listRow: {
    alignItems: "center",
    borderColor: "#E5E7EB",
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    padding: 12,
  },
  statusIcon: {
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderRadius: 8,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  rowCopy: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "900",
  },
  rowMeta: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
  },
  statusText: {
    color: "#0F766E",
    fontSize: 12,
    fontWeight: "900",
  },
  notice: {
    backgroundColor: "#F8FAFC",
    borderColor: "#DDE7F0",
    borderRadius: 8,
    borderWidth: 1,
    gap: 5,
    padding: 13,
  },
  noticeTitle: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "900",
  },
  noticeText: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19,
  },
  subtleText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 18,
  },
  messageBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
    maxWidth: "88%",
    padding: 11,
  },
  messageBubbleMine: {
    alignSelf: "flex-end",
    backgroundColor: "#ECFDF5",
  },
  messageRole: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 4,
  },
  messageText: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderRadius: 8,
    flex: 1,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 10,
  },
  secondaryButtonText: {
    color: "#0F766E",
    fontSize: 13,
    fontWeight: "900",
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 8,
    flex: 1,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 10,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "900",
  },
  timeline: {
    gap: 10,
  },
  dot: {
    backgroundColor: "#CBD5E1",
    borderRadius: 999,
    height: 11,
    width: 11,
  },
  dotComplete: {
    backgroundColor: "#0F766E",
  },
  positiveCoin: {
    color: "#0F766E",
    fontSize: 13,
    fontWeight: "900",
  },
  negativeCoin: {
    color: "#B91C1C",
    fontSize: 13,
    fontWeight: "900",
  },
  ratingRow: {
    flexDirection: "row",
    gap: 8,
  },
  reviewInput: {
    minHeight: 98,
    textAlignVertical: "top",
  },
});
