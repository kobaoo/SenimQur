import type { ReadingLogRow, RequestStatus } from "@/shared/types";

export interface ReadingsState {
  items: ReadingLogRow[];
  rows: number | null;
  status: RequestStatus;
  error: string | null;
}
