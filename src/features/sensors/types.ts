import type { RequestStatus, SensorSeries } from "@/shared/types";

export interface SensorsState {
  series: SensorSeries | null;
  status: RequestStatus;
  error: string | null;
  /** Последний запрос: ответы более старых запросов игнорируются. */
  requestId: string | null;
}
