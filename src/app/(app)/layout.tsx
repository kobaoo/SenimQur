import type { ReactNode } from "react";
import { AppShell } from "@/core/layout/AppShell";
import { AuthGate } from "@/features/auth";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <AppShell>{children}</AppShell>
    </AuthGate>
  );
}
