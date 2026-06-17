-- Add admin audit context fields for RBAC/traceability
ALTER TABLE "AdminAuditLog"
  ADD COLUMN "actorRole" TEXT,
  ADD COLUMN "requestId" TEXT,
  ADD COLUMN "idempotencyKey" TEXT;
