import {
  PermissionDeniedError,
  requirePermission as requireSharedPermission,
  type Principal,
  type RolePermissionMap,
} from "@rescusenow/security";

export type Permission =
  | "rpc:authenticated"
  | "profile:read:self"
  | "users:create";

export const AUTH_ROLE_PERMISSIONS: RolePermissionMap = {
  CITIZEN: ["rpc:authenticated", "profile:read:self"],
  DISPATCH: ["rpc:authenticated", "profile:read:self"],
  AMBULANCE: ["rpc:authenticated", "profile:read:self"],
  ADMIN: ["rpc:authenticated", "profile:read:self", "users:create"],
};

export function requirePermission(
  principal: Principal,
  permission: Permission
): void {
  requireSharedPermission(principal, permission, AUTH_ROLE_PERMISSIONS);
}

export { PermissionDeniedError };
