import { apiRequest } from "@/core/api/client";
import type { ReadingLogRow } from "@/shared/types";

export const readingsService = {
  getLog: (rows: number) => apiRequest<ReadingLogRow[]>(`/api/readings?rows=${rows}`),
};
