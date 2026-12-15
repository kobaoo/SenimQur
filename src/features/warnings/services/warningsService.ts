import { apiRequest } from "@/core/api/client";
import type { WarningAction, WarningChangeResult, WarningListItem } from "@/shared/types";

export const warningsService = {
  getAll: () => apiRequest<WarningListItem[]>("/api/warnings"),
  changeStatus: (id: string, action: WarningAction) =>
    apiRequest<WarningChangeResult>(`/api/warnings/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: { action },
    }),
};
