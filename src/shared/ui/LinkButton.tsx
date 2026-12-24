"use client";

import Button from "@mui/material/Button";
import NextLink from "next/link";
import type { ReactNode } from "react";

export function LinkButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button component={NextLink} href={href} variant="contained">
      {children}
    </Button>
  );
}
