import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { THEME_STORAGE_KEY, ThemeModeProvider } from "@/core/theme/ThemeModeProvider";
import "@/core/theme/tokens.css";

const inter = Inter({ variable: "--font-main", subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: { default: "SenimQur", template: "%s · SenimQur" },
  description: "Предиктивный мониторинг технического состояния зданий",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Скрипт ниже ставит data-theme до гидратации, об этом отличии React предупреждать не нужно.
    <html lang="ru" className={inter.variable} suppressHydrationWarning>
      <body>
        {/* Выполняется до первой отрисовки, поэтому страница не мигает светлой темой. */}
        <InitColorSchemeScript attribute="data-theme" modeStorageKey={THEME_STORAGE_KEY} />
        {/* Собирает стили MUI на сервере, чтобы страница не мигала без оформления. */}
        <AppRouterCacheProvider>
          <ThemeModeProvider>{children}</ThemeModeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
