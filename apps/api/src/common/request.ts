import { BadRequestException } from "@nestjs/common";

export function requireIdempotencyKey(idempotencyKey?: string) {
  const normalized = idempotencyKey?.trim();
  if (!normalized) {
    throw new BadRequestException("Idempotency-Key header is required.");
  }
  if (normalized.length > 160) {
    throw new BadRequestException("Idempotency-Key is too long.");
  }
  return normalized;
}

export function requiredString(value: unknown, field: string, maxLength = 500) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new BadRequestException(`${field} is required.`);
  }
  const normalized = value.trim().replace(/\s+/g, " ");
  if (normalized.length > maxLength) {
    throw new BadRequestException(`${field} is too long.`);
  }
  return normalized;
}

export function optionalString(value: unknown, maxLength = 500) {
  if (value == null || value === "") {
    return undefined;
  }
  if (typeof value !== "string") {
    throw new BadRequestException("Expected a string value.");
  }
  const normalized = value.trim().replace(/\s+/g, " ");
  if (normalized.length > maxLength) {
    throw new BadRequestException("String value is too long.");
  }
  return normalized;
}

export function positiveInt(value: unknown, field: string, fallback?: number) {
  const candidate = value == null ? fallback : Number(value);
  if (!Number.isInteger(candidate) || candidate == null || candidate <= 0) {
    throw new BadRequestException(`${field} must be a positive integer.`);
  }
  return candidate;
}
