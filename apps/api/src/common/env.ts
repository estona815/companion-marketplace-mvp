import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export interface AppConfig {
  databaseUrl: string;
  corsOrigins: string[];
  mockPayments: boolean;
  mockPayouts: boolean;
  mockAgeVerification: boolean;
  mockCalls: boolean;
  rateLimitPerMinute: number;
  rateLimitWindowMs: number;
}

const defaultDatabaseUrl =
  "postgresql://companion:companion@localhost:5432/companion_mvp";

function parseEnvFile(path: string) {
  if (!existsSync(path)) {
    return;
  }

  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
      continue;
    }

    const [rawKey, ...rawValue] = trimmed.split("=");
    const key = rawKey.trim();
    const value = rawValue
      .join("=")
      .trim()
      .replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

export function loadLocalEnv() {
  const candidates = [
    resolve(process.cwd(), ".env"),
    resolve(process.cwd(), "../../.env"),
    resolve(process.cwd(), ".env.example"),
    resolve(process.cwd(), "../../.env.example"),
  ];

  for (const candidate of candidates) {
    parseEnvFile(candidate);
  }
}

function boolEnv(name: string, fallback: boolean) {
  const value = process.env[name];
  if (value == null || value === "") {
    return fallback;
  }
  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function parseCorsOrigins(raw: string) {
  const list = raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      try {
        const parsed = new URL(origin);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("non-http");
        }
        return origin;
      } catch {
        throw new Error(`invalid cors origin: ${origin}`);
      }
    });
  if (list.length < 1) {
    return [];
  }
  return list;
}

function parsePositiveInt(name: string, fallback: number) {
  const value = process.env[name];
  if (!value) {
    return fallback;
  }
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || !Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Invalid value for ${name}: ${value}`);
  }
  return parsed;
}

function validateDatabaseUrl(databaseUrl: string) {
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required.");
  }
  if (
    !databaseUrl.startsWith("postgresql://") &&
    !databaseUrl.startsWith("postgres://")
  ) {
    throw new Error("DATABASE_URL must use postgresql protocol.");
  }
}

export function getAppConfig(): AppConfig {
  loadLocalEnv();
  const corsOrigins = parseCorsOrigins(
    process.env.CORS_ORIGINS ??
      "http://localhost:3001,http://localhost:8081,http://localhost:8082",
  );
  if (corsOrigins.length === 0) {
    throw new Error("At least one CORS origin must be configured.");
  }
  const databaseUrl = process.env.DATABASE_URL ?? defaultDatabaseUrl;
  validateDatabaseUrl(databaseUrl);

  return {
    databaseUrl,
    corsOrigins,
    mockPayments: boolEnv("MOCK_PAYMENTS", true),
    mockPayouts: boolEnv("MOCK_PAYOUTS", true),
    mockAgeVerification: boolEnv("MOCK_AGE_VERIFICATION", true),
    mockCalls: boolEnv("MOCK_CALLS", true),
    rateLimitPerMinute: parsePositiveInt("RATE_LIMIT_PER_MINUTE", 240),
    rateLimitWindowMs: parsePositiveInt("RATE_LIMIT_WINDOW_MS", 60_000),
  };
}

export function assertMockProviderBoundary(config = getAppConfig()) {
  if (
    !config.mockPayments ||
    !config.mockPayouts ||
    !config.mockAgeVerification ||
    !config.mockCalls
  ) {
    throw new Error(
      "Live payment, payout, age-verification, and call providers must remain disabled in this public MVP.",
    );
  }
}
