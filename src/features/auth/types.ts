import type { User } from "@/shared/types";

export interface Credentials {
  email: string;
  password: string;
}

export interface AuthState {
  user: User | null;
  /** idle — ещё не проверяли сессию; anonymous — проверили, пользователь не вошёл. */
  status: "idle" | "loading" | "authenticated" | "anonymous" | "failed";
  error: string | null;
}
