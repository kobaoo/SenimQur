"use client";

import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import IconButton from "@mui/material/IconButton";
import { useColorScheme } from "@mui/material/styles";

export function ThemeToggle() {
  // На сервере и при гидратации тема ещё неизвестна (undefined), тогда показываем вид для светлой.
  const { mode, systemMode, setMode } = useColorScheme();
  const isDark = (mode === "system" ? systemMode : mode) === "dark";
  const label = isDark ? "Включить светлую тему" : "Включить тёмную тему";

  return (
    <IconButton
      color="inherit"
      onClick={() => setMode(isDark ? "light" : "dark")}
      aria-label={label}
      title={label}
    >
      {isDark ? <LightModeIcon /> : <DarkModeIcon />}
    </IconButton>
  );
}
