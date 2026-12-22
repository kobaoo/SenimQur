import type { Role } from "@/shared/types";

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Администратор",
  engineer: "Инженер",
  viewer: "Наблюдатель",
};

export const WARNING_ROLES: Role[] = ["admin", "engineer"];
export const READINGS_ROLES: Role[] = ["admin", "engineer"];
