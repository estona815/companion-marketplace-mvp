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

for (const [category, content] of cases) {
  await check(category, content);
}

console.log("moderation regression ok");
