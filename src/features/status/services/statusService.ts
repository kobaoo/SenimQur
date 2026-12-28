import { apiRequest } from "@/core/api/client";
import type { BuildingStatus } from "@/shared/types";

export const statusService = {
  getById: (id: string, signal: AbortSignal) =>
    apiRequest<BuildingStatus>(`/api/status/${encodeURIComponent(id)}`, { signal }),
};
