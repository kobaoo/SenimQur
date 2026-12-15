import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { RequireRole } from "@/features/auth";
import { WarningListContainer } from "@/features/warnings";
import { WARNING_ROLES } from "@/shared/config/roles";

export const metadata: Metadata = { title: "Предупреждения" };

export default function WarningsPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Предупреждения
      </Typography>
      <RequireRole
        roles={WARNING_ROLES}
        fallback={<Alert severity="warning">Недостаточно прав для просмотра раздела</Alert>}
      >
        <WarningListContainer />
      </RequireRole>
    </Stack>
  );
}
