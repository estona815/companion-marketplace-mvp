import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { Reflector } from "@nestjs/core";
import { AppModule } from "./modules/app.module";
import { ApiErrorFilter } from "./common/api-error.filter";
import {
  MockRolesGuard,
  MockAuthGuard,
} from "./common/roles.guard";
import {
  buildMockAuthContextFromHeaders,
} from "./common/security-context";
import { assertMockProviderBoundary, getAppConfig } from "./common/env";

async function bootstrap() {
  const config = getAppConfig();
  assertMockProviderBoundary(config);
  const app = await NestFactory.create(AppModule);
  const reflector = app.get(Reflector);

  app.useGlobalFilters(new ApiErrorFilter());
  app.useGlobalGuards(
    new MockAuthGuard(reflector),
    new MockRolesGuard(reflector),
  );

  const buckets = new Map<string, { count: number; resetAt: number }>();
  const rateLimitPerWindow = Math.max(
    1,
    Math.floor(
      config.rateLimitPerMinute / (60_000 / config.rateLimitWindowMs),
    ),
  );

  app.use((req: any, res: any, next: () => void) => {
    const authContext = buildMockAuthContextFromHeaders(req.headers);
    const requestId = authContext.requestId;
    req.requestId = requestId;
    req.mockAuth = authContext;
    res.setHeader("x-request-id", requestId);

    const now = Date.now();
    const key = req.ip ?? req.socket?.remoteAddress ?? "local";
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, {
        count: 1,
        resetAt: now + config.rateLimitWindowMs,
      });
      next();
      return;
    }

    bucket.count += 1;
    if (bucket.count > rateLimitPerWindow) {
      res.statusCode = 429;
      res.setHeader("content-type", "application/json; charset=utf-8");
      res.end(
        JSON.stringify({
          error: {
            code: "rate_limit_exceeded",
            status: 429,
            message: "Too many requests.",
          },
          request: {
            requestId,
            path: req.url,
          },
        }),
      );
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
