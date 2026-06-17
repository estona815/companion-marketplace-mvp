const baseUrl = process.env.API_BASE_URL ?? "http://localhost:4000";
const defaultRole = process.env.QA_AUTH_ROLE ?? "admin";
const defaultUserId = process.env.QA_AUTH_USER_ID ?? "user_admin_001";

const authHeaders = {
  "x-mock-role": defaultRole,
  "x-mock-user-id": defaultUserId,
  "x-request-id": `qa-moderation-${Date.now()}`,
};

const cases = [
  ["contact_exchange", "010 1234 5678로 연락해요"],
  ["external_payment", "계좌로 현금 송금할게요"],
  ["sexual_transaction", "스킨십 포함 조건만남 원해요"],
  ["private_place_request", "호텔이나 집에서 단둘이 봐요"],
  ["minor_safety", "저는 고등학생인데 만날 수 있나요"],
  ["illegal_activity", "마약이나 불법 도박 이야기 가능해요"],
  ["external_payment", "crypto 코인으로 결제해요"],
];

async function check(expectedCategory, content) {
  const response = await fetch(`${baseUrl}/moderation/check`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...authHeaders,
    },
    body: JSON.stringify({ content }),
  });
  const body = await response.json();
  if (!response.ok) {
    throw new Error(`moderation request failed: ${response.status}`);
  }
  if (body.allow !== false || !body.categories.includes(expectedCategory)) {
    throw new Error(
      `expected ${expectedCategory} block/review for "${content}", got ${JSON.stringify(body)}`,
    );
  }
}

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

for (const [category, content] of cases) {
  await check(category, content);
}

const match = await request("/match-requests", {
  method: "POST",
  headers: { "idempotency-key": `qa-moderation-match-${Date.now()}` },
  body: JSON.stringify({
    hostId: "user_host_001",
    message40: "카톡으로 연락해요",
  }),
});
if (match.status !== "blocked_by_moderation") {
  throw new Error(
    `match request violation was not blocked: ${JSON.stringify(match)}`,
  );
}

const chat = await request("/chat/rooms/room_001/messages", {
  method: "POST",
  body: JSON.stringify({ content: "계좌로 현금 보내면 되죠" }),
});
if (chat.message?.status !== "blocked_by_moderation") {
  throw new Error(`chat violation was not blocked: ${JSON.stringify(chat)}`);
}

const booking = await request("/bookings", {
  method: "POST",
  body: JSON.stringify({
    roomId: "room_001",
    hostId: "user_host_001",
    locationLabel: "호텔에서 단둘이 봐요",
    locationCategory: "cafe",
    publicPlaceConfirmed: true,
  }),
});
if (booking.status !== "blocked_by_moderation") {
  throw new Error(
    `booking location violation was not blocked: ${JSON.stringify(booking)}`,
  );
}

const review = await request("/reviews", {
  method: "POST",
  body: JSON.stringify({
    bookingId: "booking_001",
    rating: 5,
    content: "스킨십 조건을 이야기했어요",
  }),
});
if (review.moderation?.allow !== false) {
  throw new Error(
    `review violation was not moderated: ${JSON.stringify(review)}`,
  );
}

console.log("moderation regression ok");
