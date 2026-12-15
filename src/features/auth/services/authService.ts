import { apiRequest } from "@/core/api/client";
import type { User } from "@/shared/types";
import type { Credentials } from "../types";

export const authService = {
  login: (credentials: Credentials) =>
    apiRequest<User>("/api/auth/login", { method: "POST", body: credentials }),
  logout: () => apiRequest<{ ok: true }>("/api/auth/logout", { method: "POST" }),
  getMe: () => apiRequest<User>("/api/auth/me"),
};
