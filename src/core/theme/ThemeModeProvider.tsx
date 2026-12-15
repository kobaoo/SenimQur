"use client";

import CssBaseline from "@mui/material/CssBaseline";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useLocalStorage } from "@/shared/hooks/useLocalStorage";

type ThemeMode = "light" | "dark";

interface ThemeModeContextValue {
  mode: ThemeMode;
  toggleMode: () => void;
}

// Для темы хватает Context: значение одно, меняется редко и не связано с API.
const ThemeModeContext = createContext<ThemeModeContextValue | null>(null);

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useLocalStorage<ThemeMode>("senimqur-theme", "light");

  const theme = useMemo(
    () =>
      createTheme({
        palette: { mode, primary: { main: mode === "light" ? "#1f5f8b" : "#7fb8dc" } },
        typography: { fontFamily: "var(--font-main), sans-serif" },
      }),
    [mode],
  );

  // Переключает CSS-переменные из tokens.css вслед за темой MUI.
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);

  const value = useMemo(
    () => ({ mode, toggleMode: () => setMode(mode === "light" ? "dark" : "light") }),
    [mode, setMode],
  );

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode(): ThemeModeContextValue {
  const value = useContext(ThemeModeContext);
  if (!value) throw new Error("useThemeMode нужно вызывать внутри ThemeModeProvider");
  return value;
}
