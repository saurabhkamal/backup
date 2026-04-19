import type { UserRole } from "@/types";

/**
 * Defines which roles can access each route prefix.
 * Order matters — more specific paths must come before less specific ones.
 * AppShell checks the current pathname against this list on every navigation.
 */
export const ROUTE_PERMISSIONS: { path: string; roles: UserRole[] }[] = [
  { path: "/analytics",  roles: ["admin", "analyst"] },
  { path: "/insights",   roles: ["admin", "analyst", "marketer"] },
  { path: "/sentiment",  roles: ["admin", "analyst", "marketer"] },
  { path: "/export",     roles: ["admin", "analyst", "marketer"] },
  { path: "/settings",   roles: ["admin", "analyst", "marketer", "viewer"] },
  { path: "/dashboard",  roles: ["admin", "analyst", "marketer", "viewer"] },
];

/**
 * Returns true if the given role is allowed to access the pathname.
 * Routes not listed in ROUTE_PERMISSIONS are allowed for all authenticated users.
 */
export function canAccess(pathname: string, role: UserRole): boolean {
  const match = ROUTE_PERMISSIONS.find((r) => pathname.startsWith(r.path));
  if (!match) return true;
  return match.roles.includes(role);
}
