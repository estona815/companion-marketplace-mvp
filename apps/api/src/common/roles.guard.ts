import {
  CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { IS_PUBLIC_ROUTE, ROLES_KEY } from "./roles.decorator";
import { MockActorRole } from "./security-context";
import type { MockAuthContext } from "./security-context";
import {
  buildMockAuthContextFromHeaders,
  hasMockAuthHeaders,
} from "./security-context";

@Injectable()
export class MockAuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_ROUTE,
      [context.getHandler(), context.getClass()],
    );
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const headers = request.headers as Record<
      string,
      string | string[] | undefined
    >;
    let auth = request.mockAuth as MockAuthContext | undefined;
    if (!auth) {
      if (!hasMockAuthHeaders(headers)) {
        throw new UnauthorizedException("mock_auth_missing");
      }
      try {
        auth = buildMockAuthContextFromHeaders(headers);
        request.mockAuth = auth;
      } catch {
        throw new UnauthorizedException("mock_auth_missing");
      }
    }

    return true;
  }
}

@Injectable()
export class MockRolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<MockActorRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const headers = request.headers as Record<
      string,
      string | string[] | undefined
    >;
    let auth = request.mockAuth as MockAuthContext | undefined;
    if (!auth) {
      if (!hasMockAuthHeaders(headers)) {
        throw new UnauthorizedException("mock_auth_missing");
      }
      try {
        auth = buildMockAuthContextFromHeaders(headers);
        request.mockAuth = auth;
      } catch {
        throw new UnauthorizedException("mock_auth_missing");
      }
    }

    const actorRole = auth.actorRole;
    if (
      actorRole === "admin" ||
      requiredRoles.includes(actorRole as MockActorRole)
    ) {
      return true;
    }

    throw new ForbiddenException("mock_forbidden");
  }
}
