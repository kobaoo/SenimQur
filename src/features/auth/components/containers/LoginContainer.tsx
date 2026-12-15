"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { LoginForm } from "../presentational/LoginForm";

export function LoginContainer() {
  const router = useRouter();
  const { status, error, login } = useAuth();

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);

  return <LoginForm isSubmitting={status === "loading"} error={error} onSubmit={login} />;
}
