import type {
  BuildingDetails,
  BuildingSummary,
  ConditionCategory,
  RequestStatus,
} from "@/shared/types";

export interface BuildingsState {
  items: BuildingSummary[];
  status: RequestStatus;
  error: string | null;
  details: {
    data: BuildingDetails | null;
    status: RequestStatus;
    error: string | null;
    /** Последний запрос: ответы более старых запросов игнорируются. */
    requestId: string | null;
  };
}

export interface BuildingFilters {
  query: string;
  condition: ConditionCategory | "all";
}
