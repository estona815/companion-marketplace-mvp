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

const metrics = [
  { label: "가입자", value: `${mockAdminDashboard.users}`, icon: Users },
  {
    label: "프로필 승인 대기",
    value: `${mockAdminDashboard.profileReviews}`,
    icon: BadgeCheck,
  },
  {
    label: "예약",
    value: `${mockAdminDashboard.bookings}`,
    icon: BookOpenCheck,
  },
  { label: "신고", value: `${mockAdminDashboard.reports}`, icon: Flag },
  {
    label: "정산 대기",
    value: `${mockAdminDashboard.payoutPendingCoin}코인`,
    icon: CircleDollarSign,
  },
  {
    label: "moderation rules",
    value: `${mockAdminDashboard.moderationRules}`,
    icon: ShieldCheck,
  },
];

const profileReviews = [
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

const navItems = [
  "dashboard",
  "profiles",
  "reports",
  "bookings",
  "ledger",
  "payouts",
  "rules",
];

export default function AdminHome() {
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
          <ShieldCheck size={22} />
          <div>
            <strong>안전 경계</strong>
            <p>{safetyBoundary.blocked}</p>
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
              {profileReviews.map((item) => (
                <div className="table-row" key={item.id}>
                  <strong>{item.nickname}</strong>
                  <span>{item.role}</span>
                  <span>{item.photos}</span>
                  <StatusPill status={item.status} />
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="신고 큐" eyebrow="Reports" id="reports">
            <div className="stack">
              {mockReports.map((report) => (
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
              {mockBookings.map((booking) => (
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
            <div className="payout">
              <Landmark size={22} />
              <div>
                <strong>
                  {mockAdminDashboard.payoutPendingCoin}코인 검토 대기
                </strong>
                <p>mock_payout_provider · production payout disabled</p>
              </div>
            </div>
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
            {mockLedgerEvents.map((event) => (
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
            {moderationRules.map((rule) => (
              <article className="rule" key={rule.id}>
                <div>
                  <strong>{rule.category}</strong>
                  <p>{rule.label}</p>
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
            {mockAdminAuditLogs.map((log) => (
              <div className="audit-row" key={log.id}>
                <ListChecks size={17} />
                <strong>{log.action}</strong>
                <span>{log.summary}</span>
                <time>{log.createdAt.slice(0, 10)}</time>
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
  children: any;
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
