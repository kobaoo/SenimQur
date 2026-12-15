import { apiRequest } from "@/core/api/client";
import type { BuildingDetails, BuildingSummary } from "@/shared/types";

export const buildingsService = {
  getAll: () => apiRequest<BuildingSummary[]>("/api/buildings"),
  getById: (id: string) =>
    apiRequest<BuildingDetails>(`/api/buildings/${encodeURIComponent(id)}`),
};
