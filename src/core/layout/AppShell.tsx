"use client";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/core/theme/ThemeToggle";
import { RequireRole, UserMenuContainer } from "@/features/auth";
import { READINGS_ROLES, WARNING_ROLES } from "@/shared/config/roles";

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const isActive = usePathname().startsWith(href);
  return (
    <Button
      component={NextLink}
      href={href}
      color="inherit"
      aria-current={isActive ? "page" : undefined}
      sx={{ textDecoration: isActive ? "underline" : "none", textUnderlineOffset: 6 }}
    >
      {children}
    </Button>
  );
}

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
