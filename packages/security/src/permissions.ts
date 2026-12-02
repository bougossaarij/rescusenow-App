import { PermissionDeniedError } from "./errors";
import { isRole, type Principal, type Role } from "./types";

export type Permission = string;

export type RolePermissionMap = Partial<
  Record<Role, readonly Permission[] | ReadonlySet<Permission>>
>;

export function hasRole(
  principal: Principal,
  roles: Role | readonly Role[]
): boolean {
  const allowedRoles = typeof roles === "string" ? [roles] : roles;
  return isRole(principal.role) && allowedRoles.includes(principal.role);
}

export function requireRole(
  principal: Principal,
  roles: Role | readonly Role[]
): void {
  if (!hasRole(principal, roles)) {
    throw new PermissionDeniedError("role insuffisant");
  }
}

export function hasPermission(
  principal: Principal,
  permission: Permission,
  permissions: RolePermissionMap
): boolean {
  if (!isRole(principal.role)) {
    return false;
  }
  const granted = permissions[principal.role];
  if (!granted) {
    return false;
  }
  if (Array.isArray(granted)) {
    return granted.includes(permission);
  }
  return (granted as ReadonlySet<Permission>).has(permission);
}

export function requirePermission(
  principal: Principal,
  permission: Permission,
  permissions: RolePermissionMap
): void {
  if (!hasPermission(principal, permission, permissions)) {
    throw new PermissionDeniedError("permission refusee");
  }
}
