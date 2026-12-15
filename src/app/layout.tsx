import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { StoreProvider } from "@/core/store/StoreProvider";
import { ThemeModeProvider } from "@/core/theme/ThemeModeProvider";
import "@/core/theme/tokens.css";

const inter = Inter({ variable: "--font-main", subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: { default: "SenimQur", template: "%s · SenimQur" },
  description: "Предиктивный мониторинг технического состояния зданий",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={inter.variable}>
      <body>
        {/* Собирает стили MUI на сервере, чтобы страница не мигала без оформления. */}
        <AppRouterCacheProvider>
          <StoreProvider>
            <ThemeModeProvider>{children}</ThemeModeProvider>
          </StoreProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
