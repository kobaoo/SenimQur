import { apiRequest } from "@/core/api/client";
import { toBuildingSearch, type BuildingQuery } from "@/shared/lib/urlQuery";
import type { BuildingDetails, BuildingSummary } from "@/shared/types";

export const buildingsService = {
  getAll: () => apiRequest<BuildingSummary[]>("/api/buildings"),
  search: (query: BuildingQuery, signal: AbortSignal) =>
    apiRequest<BuildingSummary[]>(`/api/buildings${toBuildingSearch(query)}`, { signal }),
  getById: (id: string, signal: AbortSignal) =>
    apiRequest<BuildingDetails>(`/api/buildings/${encodeURIComponent(id)}`, { signal }),
};
