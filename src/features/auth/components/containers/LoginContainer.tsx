"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getSafeReturnPath } from "@/shared/lib/returnPath";
import { useAuth } from "../../hooks/useAuth";
import { LoginForm } from "../presentational/LoginForm";

export function LoginContainer() {
  const router = useRouter();
  const { status, error, login } = useAuth();

  useEffect(() => {
    if (status !== "authenticated") return;
    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(getSafeReturnPath(next));
  }, [status, router]);

  return <LoginForm isSubmitting={status === "loading"} error={error} onSubmit={login} />;
}
