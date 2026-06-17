-- Add indexes used by admin audit-log filtering.
CREATE INDEX "AdminAuditLog_actorRole_createdAt_idx"
  ON "AdminAuditLog"("actorRole", "createdAt");

CREATE INDEX "AdminAuditLog_action_createdAt_idx"
  ON "AdminAuditLog"("action", "createdAt");

CREATE INDEX "AdminAuditLog_requestId_idx"
  ON "AdminAuditLog"("requestId");

CREATE INDEX "AdminAuditLog_idempotencyKey_idx"
  ON "AdminAuditLog"("idempotencyKey");
