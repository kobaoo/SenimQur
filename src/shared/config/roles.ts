import type { Role } from "@/shared/types";

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Администратор",
  engineer: "Инженер",
  viewer: "Наблюдатель",
};

export const WARNING_ROLES: Role[] = ["admin", "engineer"];
export const READINGS_ROLES: Role[] = ["admin", "engineer"];
export const REGISTRATION_ROLES: Role[] = ["admin", "engineer"];
export const ADMIN_ROLES: Role[] = ["admin"];

// Страницы, которых нет в списке, доступны любому вошедшему пользователю.
const PAGE_ROLES: { pattern: RegExp; roles: Role[] }[] = [
  { pattern: /^\/admin(\/|$)/, roles: ADMIN_ROLES },
  { pattern: /^\/readings(\/|$)/, roles: READINGS_ROLES },
  { pattern: /^\/warnings(\/|$)/, roles: WARNING_ROLES },
  { pattern: /^\/buildings\/new(\/|$)/, roles: REGISTRATION_ROLES },
  { pattern: /^\/buildings\/[^/]+\/warnings(\/|$)/, roles: WARNING_ROLES },
];

export function canOpenPage(role: Role, pathname: string): boolean {
  const rule = PAGE_ROLES.find(({ pattern }) => pattern.test(pathname));
  return !rule || rule.roles.includes(role);
}
