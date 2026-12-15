"use client";

import Box from "@mui/material/Box";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useAuth } from "../../hooks/useAuth";

/**
 * Показывает внутренние страницы только вошедшему пользователю.
 * Это удобство интерфейса; данные защищает проверка сессии в API.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { status, error, checkSession } = useAuth();

  useEffect(() => {
    if (status === "idle") checkSession();
    if (status === "anonymous") router.replace("/login");
  }, [status, checkSession, router]);

  if (status === "authenticated") return children;

  return (
    <Box sx={{ p: 4 }}>
      <AsyncContent
        status={status === "failed" ? "failed" : "loading"}
        error={error}
        onRetry={checkSession}
      >
        {null}
      </AsyncContent>
    </Box>
  );
}
