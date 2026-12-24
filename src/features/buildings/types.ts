import type { BuildingQuery } from "@/shared/lib/urlQuery";
import type {
  BuildingDetails,
  BuildingSummary,
  RequestStatus,
} from "@/shared/types";

export interface BuildingsState {
  items: BuildingSummary[];
  status: RequestStatus;
  error: string | null;
  /** Результат поиска хранится отдельно: сводке нужен полный список, а не отфильтрованный. */
  search: {
    items: BuildingSummary[];
    query: BuildingQuery;
    status: RequestStatus;
    error: string | null;
    requestId: string | null;
  };
  details: {
    data: BuildingDetails | null;
    status: RequestStatus;
    error: string | null;
    /** Последний запрос: ответы более старых запросов игнорируются. */
    requestId: string | null;
  };
}
