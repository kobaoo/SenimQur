"use client";

import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import IconButton from "@mui/material/IconButton";
import { useThemeMode } from "./ThemeModeProvider";

export function ThemeToggle() {
  const { mode, toggleMode } = useThemeMode();
  const label = mode === "light" ? "Включить тёмную тему" : "Включить светлую тему";

  return (
    <IconButton color="inherit" onClick={toggleMode} aria-label={label} title={label}>
      {mode === "light" ? <DarkModeIcon /> : <LightModeIcon />}
    </IconButton>
  );
}
