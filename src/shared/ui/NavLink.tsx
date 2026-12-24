"use client";

import Button from "@mui/material/Button";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface NavLinkProps {
  href: string;
  /** Подсвечивать только при полном совпадении адреса, без вложенных страниц. */
  exact?: boolean;
  children: ReactNode;
}

export function NavLink({ href, exact = false, children }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = exact ? pathname === href : pathname.startsWith(href);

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
