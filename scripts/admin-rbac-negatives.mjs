const baseUrl = process.env.API_BASE_URL ?? "http://localhost:4000";

const scenarios = [
  {
    label: "missing auth",
    headers: {},
    expect: 401,
    path: "/admin/dashboard",
    method: "GET",
  },
  {
    label: "guest forbidden on admin dashboard",
    headers: {
      "x-mock-role": "guest",
      "x-mock-user-id": "user_guest_001",
      "x-request-id": `qa-rbac-guest-${Date.now()}`,
    },
    expect: 403,
    path: "/admin/dashboard",
    method: "GET",
  },
  {
    label: "admin allowed on admin dashboard",
    headers: {
      "x-mock-role": "admin",
      "x-mock-user-id": "user_admin_001",
      "x-request-id": `qa-rbac-admin-${Date.now()}`,
    },
    expect: 200,
    path: "/admin/dashboard",
    method: "GET",
  },
  {
    label: "finance-admin denied for moderation rule create",
    headers: {
      "x-mock-role": "finance_admin",
      "x-mock-user-id": "user_finance_admin_001",
      "x-request-id": `qa-rbac-finance-${Date.now()}`,
    },
    expect: 403,
    path: "/admin/moderation-rules",
    method: "POST",
    body: {
      ruleType: "policy",
      pattern: "test",
      severity: "high",
      action: "block",
      reason: "RBAC denial regression",
    },
  },
  {
    label: "safety-admin allowed for moderation rule create",
    headers: {
      "x-mock-role": "safety_admin",
      "x-mock-user-id": "user_safety_admin_001",
      "x-request-id": `qa-rbac-safety-${Date.now()}`,
    },
    expect: 200,
    path: "/admin/moderation-rules",
    method: "POST",
    body: {
      ruleType: "policy",
      pattern: `qa_${Date.now()}_policy`,
      severity: "high",
      action: "review",
      active: true,
      reason: "RBAC safety-admin positive regression",
    },
  },
];

async function request(path, init) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const bodyText = await response.text();
  let body = null;
  if (bodyText) {
    try {
      body = JSON.parse(bodyText);
    } catch {
      body = { raw: bodyText };
    }
  }
  return { status: response.status, body };
}

for (const scenario of scenarios) {
  const response = await request(scenario.path, {
    method: scenario.method,
    headers: scenario.headers,
    body: scenario.body ? JSON.stringify(scenario.body) : undefined,
  });

  if (response.status !== scenario.expect) {
    throw new Error(
      `RBAC expected ${scenario.path} (${scenario.label}) to return ${scenario.expect}, got ${response.status}. body=${JSON.stringify(response.body)}`,
    );
  }
}

console.log("admin RBAC negative checks passed");
