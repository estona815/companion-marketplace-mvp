import { SetMetadata } from "@nestjs/common";
import { MockActorRole } from "./security-context";

export const IS_PUBLIC_ROUTE = "isPublicRoute";
export const ROLES_KEY = "requiredRoles";

export const Public = () => SetMetadata(IS_PUBLIC_ROUTE, true);

export const Roles = (...roles: MockActorRole[]) =>
  SetMetadata(ROLES_KEY, roles);
