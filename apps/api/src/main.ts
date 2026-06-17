import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { assertMockProviderBoundary, getAppConfig } from "./common/env";
import { AppModule } from "./modules/app.module";

async function bootstrap() {
  const config = getAppConfig();
  assertMockProviderBoundary(config);
  const app = await NestFactory.create(AppModule);
  const buckets = new Map<string, { count: number; resetAt: number }>();

  app.use((req: any, res: any, next: () => void) => {
    const now = Date.now();
    const key = req.ip ?? req.socket?.remoteAddress ?? "local";
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt < now) {
      buckets.set(key, { count: 1, resetAt: now + 60_000 });
      next();
      return;
    }
    bucket.count += 1;
    if (bucket.count > 240) {
      res.status(429).json({ message: "Too many requests." });
      return;
    }
    next();
  });

  app.enableCors({
    origin(origin, callback) {
      if (!origin || config.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("CORS origin is not allowed."), false);
    },
    credentials: false,
  });
  await app.listen(process.env.PORT ? Number(process.env.PORT) : 4000);
}

bootstrap();
