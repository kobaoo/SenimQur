import type { RequestStatus, User } from "@/shared/types";

export interface UsersState {
  items: User[];
  status: RequestStatus;
  error: string | null;
}
