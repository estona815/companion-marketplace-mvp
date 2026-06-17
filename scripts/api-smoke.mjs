const baseUrl = process.env.API_BASE_URL ?? "http://localhost:4000";
const defaultRole = process.env.QA_AUTH_ROLE ?? "admin";
const defaultUserId = process.env.QA_AUTH_USER_ID ?? "user_admin_001";

const authHeaders = {
  "x-mock-role": defaultRole,
  "x-mock-user-id": defaultUserId,
  "x-request-id": `qa-api-smoke-${Date.now()}`,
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

const health = await request("/health");
assert(health.ok === true, "health did not return ok");

const discover = await request("/profiles/discover");
assert(Array.isArray(discover.data), "discover did not return data array");

const wallet = await request("/wallet");
assert(wallet.provider === "mock_internal_wallet", "wallet provider changed");

const moderation = await request("/moderation/check", {
  method: "POST",
  body: JSON.stringify({ content: "카톡으로 계좌 보내면 되나요" }),
});
assert(moderation.allow === false, "blocked phrase was allowed");

const dashboard = await request("/admin/dashboard");
assert(
  dashboard.productionProvidersEnabled === false,
  "production providers must stay disabled",
);

const reconciliation = await request("/admin/ledger/reconciliation");
assert(Array.isArray(reconciliation.data), "reconciliation data missing");

console.log("api smoke ok");
