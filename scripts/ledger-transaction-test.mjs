const baseUrl = process.env.API_BASE_URL ?? "http://localhost:4000";
const runId = `qa_${Date.now()}`;
const defaultRole = process.env.QA_AUTH_ROLE ?? "admin";
const defaultUserId = process.env.QA_AUTH_USER_ID ?? "user_admin_001";

const authHeaders = {
  "x-mock-role": defaultRole,
  "x-mock-user-id": defaultUserId,
  "x-request-id": `qa-ledger-${Date.now()}`,
};

async function request(path, init) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...authHeaders,
      ...(init?.headers ?? {}),
    },
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new Error(`${path} failed: ${response.status} ${text}`);
  }
  return body;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const created = await request("/bookings", {
  method: "POST",
  body: JSON.stringify({
    roomId: "room_001",
    hostId: "user_host_001",
    hourlyRateCoin: 100,
    durationHours: 3,
    locationLabel: "성수 공공 전시장 앞 카페",
    locationCategory: "cafe",
    publicPlaceConfirmed: true,
  }),
});
assert(
  created.status === "pending_host_confirmation",
  "booking did not start in pending_host_confirmation",
);

const confirmed = await request(`/bookings/${created.id}/confirm-host`, {
  method: "POST",
});
assert(
  confirmed.status === "pending_guest_payment",
  "host confirm did not move to pending_guest_payment",
);

const payKey = `${runId}:booking_pay`;
const paid = await request(`/bookings/${created.id}/pay`, {
  method: "POST",
  headers: { "idempotency-key": payKey },
});
assert(
  paid.status === "paid_escrow",
  "pay did not move booking to paid_escrow",
);
assert(paid.ledgerEvent?.eventType === "escrow_hold", "escrow ledger missing");

const paidReplay = await request(`/bookings/${created.id}/pay`, {
  method: "POST",
  headers: { "idempotency-key": payKey },
});
assert(paidReplay.idempotentReplay === true, "pay idempotency replay failed");

await request(`/bookings/${created.id}/checkin`, {
  method: "POST",
  body: JSON.stringify({ role: "guest", safetyConfirmed: true }),
});
const active = await request(`/bookings/${created.id}/checkin`, {
  method: "POST",
  body: JSON.stringify({ role: "host", safetyConfirmed: true }),
});
assert(active.status === "active", "mutual check-in did not activate booking");

const duplicateCheckin = await request(`/bookings/${created.id}/checkin`, {
  method: "POST",
  body: JSON.stringify({ role: "guest", safetyConfirmed: true }),
});
assert(
  duplicateCheckin.status === "active",
  "duplicate check-in should keep booking active",
);

const completeKey = `${runId}:complete`;
const completed = await request(`/bookings/${created.id}/complete`, {
  method: "POST",
  headers: { "idempotency-key": completeKey },
});
assert(completed.status === "completed", "completion did not finish booking");
assert(
  completed.ledgerEvents?.some((event) => event.eventType === "escrow_release"),
  "escrow_release ledger missing",
);

const completedReplay = await request(`/bookings/${created.id}/complete`, {
  method: "POST",
  headers: { "idempotency-key": completeKey },
});
assert(
  completedReplay.idempotentReplay === true ||
    completedReplay.duplicatePrevented === true,
  "completion duplicate protection failed",
);

const refundAfterComplete = await request(
  `/admin/bookings/${created.id}/refund`,
  {
    method: "POST",
    headers: { "idempotency-key": `${runId}:refund_after_complete` },
    body: JSON.stringify({
      reason: "QA completed booking refund duplicate guard",
    }),
  },
);
assert(
  refundAfterComplete.duplicatePrevented === true,
  "completed booking refund duplicate guard failed",
);

const releaseAfterComplete = await request(
  `/admin/bookings/${created.id}/release-escrow`,
  {
    method: "POST",
    headers: { "idempotency-key": `${runId}:release_after_complete` },
    body: JSON.stringify({
      reason: "QA completed booking release duplicate guard",
    }),
  },
);
assert(
  releaseAfterComplete.duplicatePrevented === true,
  "completed booking release duplicate guard failed",
);

console.log("ledger transaction ok");
