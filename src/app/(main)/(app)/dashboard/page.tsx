import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { RequireRole } from "@/features/auth";
import { ConditionSummaryContainer } from "@/features/buildings";
import { NewWarningsContainer } from "@/features/warnings";
import { WARNING_ROLES } from "@/shared/config/roles";

export const metadata: Metadata = { title: "Сводка" };

// Сводка — не отдельная фича, а композиция готовых блоков двух фич.
export default function DashboardPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Сводка
      </Typography>
      <ConditionSummaryContainer />
      <RequireRole roles={WARNING_ROLES}>
        <NewWarningsContainer />
      </RequireRole>
      <Typography variant="body2" color="text.secondary">
        Данные синтетические. Прогноз строит заглушка вместо нейросети, правило перехода к
        категориям — иллюстративное.
      </Typography>
    </Stack>
  );
}
