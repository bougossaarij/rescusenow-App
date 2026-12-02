export const ROLES = [
  "CITIZEN",
  "DISPATCH",
  "AMBULANCE",
  "ADMIN",
] as const;

export type Role = (typeof ROLES)[number];

export interface Principal {
  userId: string;
  email: string;
  role: Role;
}

export function isRole(value: unknown): value is Role {
  return (
    typeof value === "string" &&
    (ROLES as readonly string[]).includes(value)
  );
}

export function isPrincipal(value: unknown): value is Principal {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const principal = value as Record<string, unknown>;
  return (
    typeof principal.userId === "string" &&
    principal.userId.length > 0 &&
    typeof principal.email === "string" &&
    isRole(principal.role)
  );
}
