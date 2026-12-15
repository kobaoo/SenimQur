"use client";

import type { ReactNode } from "react";
import type { Role } from "@/shared/types";
import { useAuth } from "../../hooks/useAuth";

interface RequireRoleProps {
  roles: Role[];
  /** Что показать при нехватке прав; по умолчанию — ничего. */
  fallback?: ReactNode;
  children: ReactNode;
}

export function RequireRole({ roles, fallback = null, children }: RequireRoleProps) {
  const { user } = useAuth();
  return user && roles.includes(user.role) ? children : fallback;
}
