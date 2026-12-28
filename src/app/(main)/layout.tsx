import type { ReactNode } from "react";
import { StoreProvider } from "@/core/store/StoreProvider";

/** Общий store для входа и внутренних страниц. Публичной /status он не нужен и туда не загружается. */
export default function MainLayout({ children }: { children: ReactNode }) {
  return <StoreProvider>{children}</StoreProvider>;
}
