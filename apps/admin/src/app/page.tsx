import type { ReactNode } from "react";
import {
  BadgeCheck,
  BookOpenCheck,
  CircleDollarSign,
  Flag,
  Landmark,
  ListChecks,
  ScrollText,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  mockAdminAuditLogs,
  mockAdminDashboard,
  mockBookings,
  mockHosts,
  mockLedgerEvents,
  mockReports,
  moderationRules,
  safetyBoundary,
} from "@companion/shared";

export const dynamic = "force-dynamic";

type ApiList<T> = { data: T[] };
type Dashboard = typeof mockAdminDashboard & {
  productionProvidersEnabled?: boolean;
  safetyBoundary?: string;
};
type ProfileReview = {
  id: string;
  profileId?: string;
  nickname: string;
  role?: string;
  reviewStatus?: string;
  status?: string;
  uploadedPhotos?: number;
  photos?: number;
};
type ReportRow = {
  id: string;
  category: string;
  targetType: string;
  content: string;
  status: string;
};
type BookingRow = {
  id: string;
  hostNickname: string;
  locationLabel: string;
  totalCoin: number;
  status: string;
};
type LedgerRow = {
  id: string;
  eventType: string;
  description: string;
  amountCoin: number;
};
type RuleRow = {
  id: string;
  category?: string;
  ruleType?: string;
  label?: string;
  severity: string;
  action: string;
};
type AuditRow = {
  id: string;
  action: string;
  actorRole?: string;
  actorId?: string;
  targetType?: string;
  targetId?: string;
  summary?: string;
  createdAt: string;
  requestId?: string;
  idempotencyKey?: string;
};
type PayoutRow = {
  id: string;
  amountCoin: number;
  provider: string;
  status: string;
};

type AdminAuthContext = {
  role: string;
  actorId: string;
};

const adminAuthContext: AdminAuthContext = {
  role: process.env.NEXT_PUBLIC_MOCK_ROLE ?? "admin",
  actorId: process.env.NEXT_PUBLIC_MOCK_USER_ID ?? "user_admin_001",
};

const navItems = [
  "dashboard",
  "profiles",
  "reports",
  "bookings",
  "ledger",
  "payouts",
  "rules",
];

const fallbackProfileReviews: ProfileReview[] = [
  {
    id: "profile_guest_001",
    nickname: "보현왕자",
    role: "guest",
    status: "pending_review",
    photos: 3,
  },
  ...mockHosts.map((host) => ({
    id: host.id,
    nickname: host.nickname,
    role: "host",
    status: host.reviewStatus,
    photos: 3,
  })),
];

async function fetchJson<T>(path: string, fallback: T): Promise<T> {
  const apiBaseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    process.env.API_BASE_URL ??
    "http://localhost:4000";

  const headers = {
    "x-mock-role": adminAuthContext.role,
    "x-mock-user-id": adminAuthContext.actorId,
    "x-request-id": `admin-ui-${Date.now()}`,
  };

  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      headers,
      cache: "no-store",
    });
    if (!response.ok) {
      return fallback;
    }
    return (await response.json()) as T;
  } catch {
    return fallback;
  }
}

async function getAdminSnapshot() {
  const [
    dashboard,
    profiles,
    reports,
    bookings,
    ledger,
    payouts,
    rules,
    auditLogs,
  ] = await Promise.all([
    fetchJson<Dashboard>("/admin/dashboard", mockAdminDashboard),
    fetchJson<ApiList<ProfileReview>>("/admin/profile-reviews", {
      data: fallbackProfileReviews,
    }),
    fetchJson<ApiList<ReportRow>>("/admin/reports", { data: mockReports }),
    fetchJson<ApiList<BookingRow>>("/admin/bookings", { data: mockBookings }),
    fetchJson<ApiList<LedgerRow>>("/admin/ledger", { data: mockLedgerEvents }),
    fetchJson<ApiList<PayoutRow>>("/admin/payouts", {
      data: [
        {
          id: "payout_001",
          amountCoin: mockAdminDashboard.payoutPendingCoin,
          provider: "mock_payout_provider",
          status: "pending_review",
        },
      ],
    }),
    fetchJson<ApiList<RuleRow>>("/admin/moderation-rules", {
      data: moderationRules,
    }),
    fetchJson<ApiList<AuditRow>>(
      `/admin/audit-logs?actorRole=${encodeURIComponent(adminAuthContext.role)}&limit=200`,
      {
        data: mockAdminAuditLogs,
      },
    ),
  ]);

  return {
    dashboard,
    profileReviews: profiles.data,
    reports: reports.data,
    bookings: bookings.data,
    ledger: ledger.data,
    payouts: payouts.data,
    rules: rules.data,
    auditLogs: auditLogs.data,
  };
}

export default async function AdminHome() {
  const snapshot = await getAdminSnapshot();
  const pendingPayoutCoin = snapshot.payouts.reduce(
    (sum, payout) =>
      ["requested", "pending_review", "blocked"].includes(payout.status)
        ? sum + payout.amountCoin
        : sum,
    0,
  );
  const metrics = [
    { label: "가입자", value: `${snapshot.dashboard.users}`, icon: Users },
    {
      label: "프로필 승인 대기",
      value: `${snapshot.dashboard.profileReviews}`,
      icon: BadgeCheck,
    },
    {
      label: "예약",
      value: `${snapshot.dashboard.bookings}`,
      icon: BookOpenCheck,
    },
    { label: "신고", value: `${snapshot.dashboard.reports}`, icon: Flag },
    {
      label: "정산 대기",
      value: `${pendingPayoutCoin || snapshot.dashboard.payoutPendingCoin}코인`,
      icon: CircleDollarSign,
    },
    {
      label: "moderation rules",
      value: `${snapshot.dashboard.moderationRules}`,
      icon: ShieldCheck,
    },
  ];

  return (
    <main className="shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Companion MVP</p>
          <h1>운영 콘솔</h1>
        </div>
        <nav aria-label="Admin sections">
          {navItems.map((item) => (
            <a href={`#${item}`} key={item}>
              {item}
            </a>
          ))}
        </nav>
        <div className="policy-note">
          <strong>Mock providers only</strong>
          <span>
            결제, 정산, 성인 인증, 통화 provider는 production 비활성 상태입니다.
          </span>
        </div>
      </aside>

      <section className="content">
        <header className="top" id="dashboard">
          <div>
            <p className="eyebrow">오늘의 운영 상태</p>
            <h2>안전 검수와 원장을 함께 봅니다</h2>
          </div>
          <a className="audit-link" href="#audit">
            감사 로그
          </a>
        </header>

        <section className="metrics" aria-label="Dashboard metrics">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <article key={metric.label} className="metric">
                <Icon size={20} />
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
              </article>
            );
          })}
        </section>

        <section className="band">
          <span className="eyebrow">권한 경계</span>
          <ShieldCheck size={22} />
          <div>
            <strong>안전 경계</strong>
            <p>{snapshot.dashboard.safetyBoundary ?? safetyBoundary.blocked}</p>
            <p>
              현재 화면은 `{adminAuthContext.role}` 역할로 접근 중 ( actor:{" "}
              {adminAuthContext.actorId})
            </p>
          </div>
        </section>

        <section className="grid">
          <Panel title="프로필 승인" eyebrow="Profile review" id="profiles">
            <div className="table">
              <div className="table-head">
                <span>사용자</span>
                <span>역할</span>
                <span>사진</span>
                <span>상태</span>
              </div>
              {snapshot.profileReviews.map((item) => (
                <div className="table-row" key={item.id}>
                  <strong>{item.nickname}</strong>
                  <span>{item.role ?? "profile"}</span>
                  <span>{item.uploadedPhotos ?? item.photos ?? 0}</span>
                  <StatusPill
                    status={item.reviewStatus ?? item.status ?? "unknown"}
                  />
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="신고 큐" eyebrow="Reports" id="reports">
            <div className="stack">
              {snapshot.reports.map((report) => (
                <article className="queue-row" key={report.id}>
                  <div>
                    <strong>{report.category}</strong>
                    <p>
                      {report.targetType} · {report.content}
                    </p>
                  </div>
                  <StatusPill status={report.status} />
                </article>
              ))}
            </div>
          </Panel>
        </section>

        <section className="grid">
          <Panel title="예약/에스크로" eyebrow="Bookings" id="bookings">
            <div className="stack">
              {snapshot.bookings.map((booking) => (
                <article className="booking-row" key={booking.id}>
                  <div>
                    <strong>{booking.hostNickname}</strong>
                    <p>{booking.locationLabel}</p>
                  </div>
                  <div className="amounts">
                    <span>{booking.totalCoin}코인</span>
                    <StatusPill status={booking.status} />
                  </div>
                </article>
              ))}
            </div>
          </Panel>

          <Panel title="정산" eyebrow="Payouts" id="payouts">
            {snapshot.payouts.slice(0, 2).map((payout) => (
              <div className="payout" key={payout.id}>
                <Landmark size={22} />
                <div>
                  <strong>{payout.amountCoin}코인 검토 대기</strong>
                  <p>
                    {payout.provider} · {payout.status} · production payout
                    disabled
                  </p>
                </div>
              </div>
            ))}
            <div className="payout">
              <CircleDollarSign size={22} />
              <div>
                <strong>플랫폼 수수료율 40%</strong>
                <p>
                  완료 또는 분쟁 해결 후 서버가 release/refund를 기록합니다.
                </p>
              </div>
            </div>
          </Panel>
        </section>

        <Panel title="원장" eyebrow="Ledger" id="ledger" wide>
          <div className="ledger">
            {snapshot.ledger.map((event) => (
              <div className="ledger-row" key={event.id}>
                <ScrollText size={17} />
                <strong>{event.eventType}</strong>
                <span>{event.description}</span>
                <em className={event.amountCoin < 0 ? "negative" : "positive"}>
                  {event.amountCoin > 0 ? "+" : ""}
                  {event.amountCoin}
                </em>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Moderation rules" eyebrow="Policy" id="rules" wide>
          <div className="rules">
            {snapshot.rules.map((rule) => (
              <article className="rule" key={rule.id}>
                <div>
                  <strong>{rule.category ?? rule.ruleType}</strong>
                  <p>{rule.label ?? rule.ruleType}</p>
                </div>
                <div className="rule-meta">
                  <StatusPill status={rule.severity} />
                  <span>{rule.action}</span>
                </div>
              </article>
            ))}
          </div>
        </Panel>

        <Panel title="감사 로그" eyebrow="Audit logs" id="audit" wide>
          <div className="audit">
            {snapshot.auditLogs.map((log) => (
              <div className="audit-row" key={log.id}>
                <ListChecks size={17} />
                <strong>{log.action}</strong>
                <span>
                  {log.summary ??
                    `${log.targetType ?? "target"}:${log.targetId ?? ""}`}
                </span>
                <time>{log.createdAt.slice(0, 10)}</time>
                <span className="muted">
                  actor {log.actorRole ?? "unknown"}/{log.actorId ?? "-"}
                </span>
                <span className="muted">
                  req {log.requestId ?? "-"} / idem {log.idempotencyKey ?? "-"}
                </span>
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </main>
  );
}

function Panel({
  title,
  eyebrow,
  id,
  wide,
  children,
}: {
  title: string;
  eyebrow: string;
  id: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={wide ? "panel panel-wide" : "panel"} id={id}>
      <div className="panel-head">
        <p className="eyebrow">{eyebrow}</p>
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone =
    status.includes("critical") ||
    status.includes("high") ||
    status.includes("open") ||
    status.includes("disputed")
      ? "danger"
      : status.includes("pending") || status.includes("reviewing")
        ? "warning"
        : "safe";

  return <span className={`pill ${tone}`}>{status}</span>;
}
