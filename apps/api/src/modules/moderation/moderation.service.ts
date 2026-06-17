import { createHash } from "node:crypto";
import { Injectable } from "@nestjs/common";
import {
  moderateContent as fallbackModerateContent,
  moderationRules as fallbackRules,
  type ModerationAction,
  type ModerationCategory,
  type ModerationResult,
  type ModerationRule,
  type ModerationSeverity,
} from "@companion/shared";
import { ModerationStatus } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../common/prisma.service";

const severityRank: Record<ModerationSeverity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

function contentHash(content: string) {
  return createHash("sha256").update(content).digest("hex");
}

function toRule(row: {
  id: string;
  ruleType: string;
  pattern: string;
  severity: string;
  action: string;
  active: boolean;
}): ModerationRule {
  return {
    id: row.id,
    category: row.ruleType as ModerationCategory,
    severity: row.severity as ModerationSeverity,
    action: row.action as ModerationAction,
    label: row.ruleType,
    pattern: row.pattern,
    active: row.active,
  };
}

@Injectable()
export class ModerationService {
  constructor(private readonly prisma: PrismaService) {}

  async moderateContent(
    content: string,
    source?: {
      userId?: string;
      sourceType: string;
      sourceId?: string;
      metadataJson?: Record<string, unknown>;
    },
  ) {
    const result = await this.evaluateContent(content ?? "");
    if (source) {
      await this.recordModerationEvent(content ?? "", result, source);
    }
    return result;
  }

  async getRules() {
    const rules = await this.prisma.moderationRule.findMany({
      orderBy: [{ active: "desc" }, { ruleType: "asc" }],
    });

    return rules.length > 0 ? rules.map(toRule) : fallbackRules;
  }

  async recordModerationEvent(
    rawContent: string,
    result: ModerationResult,
    source: {
      userId?: string;
      sourceType: string;
      sourceId?: string;
      metadataJson?: Record<string, unknown>;
    },
  ) {
    const status = result.allow
      ? ModerationStatus.allowed
      : result.adminReviewRequired
        ? ModerationStatus.pending_review
        : ModerationStatus.blocked;

    return this.prisma.moderationEvent.create({
      data: {
        userId: source.userId,
        sourceType: source.sourceType,
        sourceId: source.sourceId,
        contentHash: contentHash(rawContent),
        sanitizedText: result.allow ? result.sanitizedContent : null,
        status,
        severity: result.severity,
        categories: result.categories,
        action: result.action,
        metadataJson: (source.metadataJson ?? {}) as Prisma.InputJsonValue,
      },
    });
  }

  private async evaluateContent(content: string): Promise<ModerationResult> {
    const sanitizedContent = content.trim().replace(/\s+/g, " ");
    if (!sanitizedContent) {
      return fallbackModerateContent("");
    }

    const rules = await this.getRules();
    const matches = rules.filter((rule) => {
      if (!rule.active) {
        return false;
      }
      try {
        return new RegExp(rule.pattern, "i").test(sanitizedContent);
      } catch {
        return false;
      }
    });

    if (matches.length === 0) {
      return {
        allow: true,
        severity: "low",
        categories: [],
        action: "allow",
        sanitizedContent,
        adminReviewRequired: false,
      };
    }

    const top = [...matches].sort(
      (a, b) => severityRank[b.severity] - severityRank[a.severity],
    )[0];

    return {
      allow: false,
      severity: top.severity,
      categories: [...new Set(matches.map((match) => match.category))],
      action: top.action,
      sanitizedContent,
      userWarningMessage:
        "안전정책에 맞지 않는 표현이 포함되어 있어 수정이 필요합니다.",
      adminReviewRequired:
        top.severity === "high" || top.severity === "critical",
    };
  }
}
