import { Global, Module } from "@nestjs/common";
import { CommonModule } from "../../common/common.module";
import { ModerationModule } from "../moderation/moderation.module";
import { MarketplaceService } from "./marketplace.service";

@Global()
@Module({
  imports: [CommonModule, ModerationModule],
  providers: [MarketplaceService],
  exports: [MarketplaceService],
})
export class MarketplaceModule {}
