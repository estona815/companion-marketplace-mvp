import {
  BadgeCheck,
  BookOpenCheck,
  CircleDollarSign,
  Flag,
  ShieldCheck,
  Users
} from "lucide-react";

const metrics = [
  { label: "가입자", value: "128", icon: Users },
  { label: "프로필 승인 대기", value: "14", icon: BadgeCheck },
  { label: "예약", value: "27", icon: BookOpenCheck },
  { label: "신고", value: "8", icon: Flag },
  { label: "정산 대기", value: "1,840코인", icon: CircleDollarSign },
  { label: "위험 계정", value: "5", icon: ShieldCheck }
];

const queues = [
  "프로필 사진 검수",
  "연락처 교환 감지",
  "예약 분쟁",
  "후기 승인",
  "정산 보류",
  "금칙어 룰 업데이트"
];

export default function AdminHome() {
  return (
    <main className="shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Companion MVP</p>
          <h1>운영 콘솔</h1>
        </div>
        <nav>
          {["대시보드", "사용자", "프로필 승인", "신고", "예약", "원장", "정산", "정책"].map(
            (item) => (
              <a key={item}>{item}</a>
            )
          )}
        </nav>
      </aside>
      <section className="content">
        <header className="top">
          <div>
            <p className="eyebrow">오늘의 운영 상태</p>
            <h2>안전 검수와 정산 흐름을 먼저 봅니다</h2>
          </div>
          <button>감사 로그 보기</button>
        </header>
        <section className="metrics">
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
        <section className="panel">
          <div>
            <p className="eyebrow">작업 큐</p>
            <h3>검토가 필요한 항목</h3>
          </div>
          <div className="queue">
            {queues.map((queue, index) => (
              <div key={queue} className="queue-row">
                <span>{queue}</span>
                <strong>{index + 2}건</strong>
              </div>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}

