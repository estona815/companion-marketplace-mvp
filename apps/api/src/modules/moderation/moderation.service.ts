import { Injectable } from "@nestjs/common";
import { moderateContent, moderationRules } from "@companion/shared";

@Injectable()
export class ModerationService {
  moderateContent(content: string) {
    return moderateContent(content ?? "");
  }

  getRules() {
    return moderationRules;
  }
}
