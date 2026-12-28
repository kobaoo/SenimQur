import { createTheme, type Shadows } from "@mui/material/styles";

// Значения живут в tokens.css. Здесь токены только назначаются ролям MUI, поэтому светлая и тёмная
// палитры одинаковы: при смене темы меняются сами переменные.
const palette = {
  primary: {
    main: "var(--color-primary)",
    light: "var(--color-primary)",
    dark: "var(--color-primary-strong)",
    contrastText: "var(--color-on-primary)",
  },
  error: {
    main: "var(--color-error)",
    light: "var(--color-error)",
    dark: "var(--color-error)",
    contrastText: "var(--color-surface)",
  },
  background: { default: "var(--color-background)", paper: "var(--color-surface)" },
  text: { primary: "var(--color-text)", secondary: "var(--color-text-muted)" },
  divider: "var(--color-border)",
};

const shadows = Array.from({ length: 25 }, (_, level) => {
  if (level === 0) return "none";
  return level < 6 ? "var(--shadow-card)" : "var(--shadow-popup)";
}) as Shadows;

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "data-theme", nativeColor: true },
  colorSchemes: { light: { palette }, dark: { palette } },
  // Медиазапросы не читают CSS-переменные, поэтому точки перелома заданы числами.
  breakpoints: { values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 } },
  spacing: "var(--space-unit)",
  shape: { borderRadius: "var(--radius-md)" },
  shadows,
  typography: {
    fontFamily: "var(--font-family)",
    h3: { fontSize: "var(--font-size-2xl)", fontWeight: "var(--font-weight-bold)" },
    h4: { fontSize: "var(--font-size-xl)", fontWeight: "var(--font-weight-bold)" },
    h6: { fontSize: "var(--font-size-lg)", fontWeight: "var(--font-weight-medium)" },
    body1: { fontSize: "var(--font-size-md)" },
    body2: { fontSize: "var(--font-size-sm)" },
    button: { textTransform: "none", fontWeight: "var(--font-weight-medium)" },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: "none", border: "1px solid var(--color-border)" } },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          border: "none",
          borderBottom: "1px solid var(--color-border)",
          backgroundColor: "var(--color-surface)",
          color: "var(--color-text)",
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: "var(--color-border)" },
        head: { color: "var(--color-text-muted)" },
      },
    },
  },
});
