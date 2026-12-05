import type { Role } from "@/types/admin";

/** httpOnly cookie that holds the backend-issued JWT. Never readable from browser JS. */
export const SESSION_COOKIE = "vybout_admin_session";
/** Matches the backend token lifetime (7 days). */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

const ADMIN_ROLES: readonly Role[] = ["ADMIN", "SUPER_ADMIN"];

/** UI convenience only. The backend enforces roles on every /admin route. */
export function hasAdminRole(roles: readonly string[] | undefined | null): boolean {
  return !!roles?.some((r) => ADMIN_ROLES.includes(r as Role));
}

export function isSuperAdmin(roles: readonly string[] | undefined | null): boolean {
  return !!roles?.includes("SUPER_ADMIN");
}
