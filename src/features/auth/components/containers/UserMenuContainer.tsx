"use client";

import { useAuth } from "../../hooks/useAuth";
import { UserMenu } from "../presentational/UserMenu";

export function UserMenuContainer() {
  const { user, logout } = useAuth();
  return user ? <UserMenu user={user} onLogout={logout} /> : null;
}
