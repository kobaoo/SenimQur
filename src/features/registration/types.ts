import type { EngineerOption, RequestStatus } from "@/shared/types";

export type CheckStatus = "checking" | "available" | "taken" | "error";

export interface IdentifierCheck {
  status: CheckStatus;
  requestId: string;
}

export interface RegistrationState {
  engineers: { items: EngineerOption[]; status: RequestStatus; error: string | null };
  /** Ключ — «поле:значение», поэтому ответ не может попасть к другому значению. */
  checks: Record<string, IdentifierCheck>;
}
