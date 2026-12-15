import type { RequestStatus, WarningListItem } from "@/shared/types";

export interface WarningsState {
  items: WarningListItem[];
  status: RequestStatus;
  error: string | null;
  /** Предупреждения, по которым сейчас идёт запрос: их кнопки отключены. */
  updatingIds: string[];
  /** Ошибка действия хранится отдельно, чтобы из-за неё не пропадал весь список. */
  actionError: string | null;
}
