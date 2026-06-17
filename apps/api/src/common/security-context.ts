import { randomUUID } from "node:crypto";

export type MockActorRole =
  | "guest"
  | "host"
  | "both"
  | "admin"
  | "safety_admin"
  | "finance_admin";

export interface MockAuthContext {
  actorId: string;
  actorRole: MockActorRole;
  requestId: string;
}

export interface AdminAuditContext extends MockAuthContext {
  idempotencyKey?: string;
}

type HeaderInput =
  | string
  | string[]
  | undefined
  | (string | undefined)[]
  | number;

const defaultActorByRole: Record<MockActorRole, string> = {
  guest: "user_guest_001",
  host: "user_host_001",
  both: "user_host_001",
  admin: "user_admin_001",
  safety_admin: "user_admin_001",
  finance_admin: "user_admin_001",
};

const sensitiveHeaderKeys = new Set([
  "authorization",
  "x-api-key",
  "cookie",
  "set-cookie",
  "x-mock-session",
  "access-token",
  "refresh-token",
]);

function toHeaderValue(value?: HeaderInput) {
  if (Array.isArray(value)) {
    return value.find(Boolean)?.trim() ?? "";
  }
  if (typeof value === "number") {
    return String(value);
  }
  return value?.toString().trim() ?? "";
}

export function hasMockAuthHeaders(headers: Record<string, HeaderInput>) {
  return Boolean(
    toHeaderValue(headers["x-mock-session"]) ||
    toHeaderValue(headers["x-mock-role"]) ||
    toHeaderValue(headers["x-mock-user-id"]),
  );
}

export function requestIdFromHeaders(headers: Record<string, HeaderInput>) {
  return toHeaderValue(
    ["x-request-id", "x-correlation-id", "x-request-id-legacy"]
      .map((key) => toHeaderValue(headers[key]))
      .find(Boolean),
  );
}

export function normalizeMockRole(rawRole?: string): MockActorRole | undefined {
  const normalized = (rawRole ?? "").trim().toLowerCase();
  if (!normalized) {
    return undefined;
  }
  if (
    normalized === "guest" ||
    normalized === "host" ||
    normalized === "both" ||
    normalized === "admin" ||
    normalized === "safety_admin" ||
    normalized === "finance_admin"
  ) {
    return normalized;
  }
  return undefined;
}

function parseMockSessionHeader(rawSession?: string): {
  actorRole?: MockActorRole;
  actorId?: string;
} {
  if (!rawSession) {
    return {};
  }
  try {
    const parsed = JSON.parse(rawSession);
    if (parsed && typeof parsed === "object") {
      const parsedRole = normalizeMockRole(parsed.role);
      const actorId =
        typeof parsed.userId === "string" ? parsed.userId.trim() : "";
      return {
        actorId,
        actorRole: parsedRole,
      };
    }
  } catch {
    return {};
  }
  return {};
}

export function buildMockAuthContextFromHeaders(
  headers: Record<string, HeaderInput>,
): MockAuthContext {
  const rawRole = toHeaderValue(headers["x-mock-role"]);
  const session = parseMockSessionHeader(
    toHeaderValue(headers["x-mock-session"]),
  );
  const roleFromHeader = normalizeMockRole(rawRole);
  if (rawRole && !roleFromHeader) {
    throw new Error("unsupported mock role");
  }
  const actorRole = (session.actorRole ??
    roleFromHeader ??
    "guest") as MockActorRole;
  const actorId =
    session.actorId ||
    toHeaderValue(headers["x-mock-user-id"]) ||
    defaultActorByRole[actorRole];
  const requestId = requestIdFromHeaders(headers) || `mock-${randomUUID()}`;

  if (!actorId) {
    throw new Error("mock actor id is required for mock auth");
  }

  return {
    actorId,
    actorRole,
    requestId,
  };
}

export function buildAdminAuditContext(
  headers: Record<string, HeaderInput>,
  overrides: {
    idempotencyKey?: string;
  } = {},
): AdminAuditContext {
  const auth = buildMockAuthContextFromHeaders(headers);
  return {
    ...auth,
    ...overrides,
  };
}

export function sanitizeForLog(value: unknown): unknown {
  if (value == null) {
    return value;
  }
  if (typeof value !== "object") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForLog(item));
  }
  const src = value as Record<string, unknown>;
  const output: Record<string, unknown> = {};

  Object.entries(src).forEach(([key, nested]) => {
    if (sensitiveHeaderKeys.has(key.toLowerCase())) {
      output[key] = "[redacted]";
      return;
    }

    if (
      key.toLowerCase().includes("token") ||
      key.toLowerCase().includes("secret")
    ) {
      output[key] = "[redacted]";
      return;
    }

    output[key] = sanitizeForLog(nested);
  });

  return output;
}
