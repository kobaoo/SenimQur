import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

interface StatCardProps {
  value: number;
  /** Цвет полосы слева, например токен категории. */
  accent?: string;
  children: ReactNode;
}

/** Крупное число и пояснение к нему. */
export function StatCard({ value, accent = "var(--color-primary)", children }: StatCardProps) {
  return (
    <Paper sx={{ p: 2, borderLeft: `4px solid ${accent}` }}>
      <Typography variant="h3" component="p" gutterBottom>
        {value}
      </Typography>
      {children}
    </Paper>
  );
}
