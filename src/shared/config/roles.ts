import type { Role } from "@/shared/types";

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Администратор",
  engineer: "Инженер",
  viewer: "Наблюдатель",
};

// Одна константа для сервера (403) и клиента (скрытие UI), чтобы правила не разошлись.
export const WARNING_ROLES: Role[] = ["admin", "engineer"];
export const READINGS_ROLES: Role[] = ["admin", "engineer"];
