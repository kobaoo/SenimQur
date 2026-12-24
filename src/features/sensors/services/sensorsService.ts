import { apiRequest } from "@/core/api/client";
import type { SeriesQuery } from "@/shared/lib/urlQuery";
import type { SensorSeries } from "@/shared/types";

export const sensorsService = {
  getSeries: (
    buildingId: string,
    sensorId: string,
    { days, level }: SeriesQuery,
    signal: AbortSignal,
  ) =>
    apiRequest<SensorSeries>(
      `/api/buildings/${encodeURIComponent(buildingId)}/sensors/${encodeURIComponent(sensorId)}?days=${days}&level=${level}`,
      { signal },
    ),
};
