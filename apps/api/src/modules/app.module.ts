import { Module } from "@nestjs/common";
import { CommonModule } from "../common/common.module";
import { AdminModule } from "./admin/admin.module";
import { AuthModule } from "./auth/auth.module";
import { BookingsModule } from "./bookings/bookings.module";
import { ChatModule } from "./chat/chat.module";
import { HealthModule } from "./health/health.module";
import { MatchingModule } from "./matching/matching.module";
import { ModerationModule } from "./moderation/moderation.module";
import { MarketplaceModule } from "./marketplace/marketplace.module";
import { ProfilesModule } from "./profiles/profiles.module";
import { ReportsModule } from "./reports/reports.module";
import { ReviewsModule } from "./reviews/reviews.module";
import { WalletModule } from "./wallet/wallet.module";

@Module({
  imports: [
    CommonModule,
    MarketplaceModule,
    HealthModule,
    AuthModule,
    ProfilesModule,
    MatchingModule,
    ChatModule,
    BookingsModule,
    WalletModule,
    ModerationModule,
    ReportsModule,
    ReviewsModule,
    AdminModule,
  ],
})
export class AppModule {}
