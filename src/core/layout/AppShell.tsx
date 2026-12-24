"use client";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/core/theme/ThemeToggle";
import { RequireRole, UserMenuContainer } from "@/features/auth";
import { ADMIN_ROLES, READINGS_ROLES, WARNING_ROLES } from "@/shared/config/roles";
import { NavLink } from "@/shared/ui/NavLink";

/** Общий каркас внутренних страниц: шапка, навигация, область содержимого. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <AppBar position="static">
        <Toolbar sx={{ flexWrap: "wrap", gap: 1 }}>
          <Typography variant="h6" component="span" sx={{ mr: 2 }}>
            SenimQur
          </Typography>
          <Box component="nav" aria-label="Основная навигация" sx={{ flexGrow: 1 }}>
            <NavLink href="/dashboard">Сводка</NavLink>
            <NavLink href="/buildings">Объекты</NavLink>
            <RequireRole roles={WARNING_ROLES}>
              <NavLink href="/warnings">Предупреждения</NavLink>
            </RequireRole>
            <RequireRole roles={READINGS_ROLES}>
              <NavLink href="/readings">Журнал</NavLink>
            </RequireRole>
            <RequireRole roles={ADMIN_ROLES}>
              <NavLink href="/admin/users">Пользователи</NavLink>
            </RequireRole>
          </Box>
          <ThemeToggle />
          <UserMenuContainer />
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="lg" sx={{ py: 4 }}>
        {children}
      </Container>
    </>
  );
}
