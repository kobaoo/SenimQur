import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { RequireRole } from "@/features/auth";
import { RegistrationWizardContainer } from "@/features/registration";
import { REGISTRATION_ROLES } from "@/shared/config/roles";

export const metadata: Metadata = { title: "Подключение объекта" };

export default function NewBuildingPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Подключение объекта к мониторингу
      </Typography>
      <RequireRole
        roles={REGISTRATION_ROLES}
        fallback={<Alert severity="warning">Недостаточно прав для просмотра раздела</Alert>}
      >
        <RegistrationWizardContainer />
      </RequireRole>
    </Stack>
  );
}
