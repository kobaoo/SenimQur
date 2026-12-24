import { apiRequest } from "@/core/api/client";
import type { User } from "@/shared/types";

export const usersService = {
  getAll: () => apiRequest<User[]>("/api/users"),
};
