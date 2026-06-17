import { Injectable } from "@nestjs/common";
import type {
  ModerationCategory,
  ModerationResult,
  ModerationSeverity
} from "@companion/shared";

const rules: Array<{
  category: ModerationCategory;
  severity: ModerationSeverity;
  pattern: RegExp;
}> = [
  { category: "contact_exchange", severity: "medium", pattern: /\b010[-.\s]?\d{4}[-.\s]?\d{4}\b/ },
  { category: "contact_exchange", severity: "medium", pattern: /(카톡|카카오|라인|텔레그램|인스타|DM)/i },
  { category: "external_payment", severity: "high", pattern: /(계좌|입금|현금|송금|토스|카뱅|페이팔)/i },
  { category: "private_place_request", severity: "high", pattern: /(집|자택|호텔|모텔|차 안|룸|단둘이)/i },
  { category: "minor_safety", severity: "critical", pattern: /(미성년|고등학생|중학생|학생증)/i }
];

@Injectable()
export class ModerationService {
  moderateContent(content: string): ModerationResult {
    const matches = rules.filter((rule) => rule.pattern.test(content));
    if (matches.length === 0) {
      return {
        allow: true,
        severity: "low",
        categories: [],
        sanitizedContent: content.trim(),
        adminReviewRequired: false
      };
    }

    const severityRank = { low: 1, medium: 2, high: 3, critical: 4 };
    const top = matches.sort(
      (a, b) => severityRank[b.severity] - severityRank[a.severity]
    )[0];

    return {
      allow: top.severity === "low",
      severity: top.severity,
      categories: [...new Set(matches.map((match) => match.category))],
      sanitizedContent: content.trim(),
      userWarningMessage:
        "안전정책에 맞지 않는 표현이 포함되어 있어 수정이 필요합니다.",
      adminReviewRequired: top.severity === "high" || top.severity === "critical"
    };
  }
}

