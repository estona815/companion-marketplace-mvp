import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export interface AppConfig {
  databaseUrl: string;
  corsOrigins: string[];
  mockPayments: boolean;
  mockPayouts: boolean;
  mockAgeVerification: boolean;
  mockCalls: boolean;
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

export function getAppConfig(): AppConfig {
  loadLocalEnv();
  return {
    databaseUrl: process.env.DATABASE_URL ?? defaultDatabaseUrl,
    corsOrigins: (
      process.env.CORS_ORIGINS ??
      "http://localhost:3001,http://localhost:8081,http://localhost:8082"
    )
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
    mockPayments: boolEnv("MOCK_PAYMENTS", true),
    mockPayouts: boolEnv("MOCK_PAYOUTS", true),
    mockAgeVerification: boolEnv("MOCK_AGE_VERIFICATION", true),
    mockCalls: boolEnv("MOCK_CALLS", true),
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
