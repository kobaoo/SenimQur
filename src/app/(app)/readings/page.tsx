import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { RequireRole } from "@/features/auth";
import { ReadingsLogContainer } from "@/features/readings";
import { READINGS_ROLES } from "@/shared/config/roles";
import { normalizeRowCount } from "@/shared/lib/readingsAnalysis";

export const metadata: Metadata = { title: "Журнал показаний" };

export default async function ReadingsPage({ searchParams }: PageProps<"/readings">) {
  const { rows } = await searchParams;
  const rowCount = normalizeRowCount(typeof rows === "string" ? rows : null);

  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Журнал показаний
      </Typography>
      <Typography color="text.secondary">
        Последние {rowCount.toLocaleString("ru-RU")} показаний. Прогноз и интервал строит заглушка
        вместо нейросети.
      </Typography>
      <RequireRole
        roles={READINGS_ROLES}
        fallback={<Alert severity="warning">Недостаточно прав для просмотра раздела</Alert>}
      >
        <ReadingsLogContainer rows={rowCount} />
      </RequireRole>
    </Stack>
  );
}
