import Box from "@mui/material/Box";
import type { ReactNode } from "react";

export function FieldGrid({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
        alignItems: "start",
      }}
    >
      {children}
    </Box>
  );
}
