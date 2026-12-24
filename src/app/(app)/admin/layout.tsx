import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { RequireRole } from "@/features/auth";
import { ADMIN_ROLES } from "@/shared/config/roles";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <RequireRole
      roles={ADMIN_ROLES}
      fallback={<Alert severity="warning">Недостаточно прав для просмотра раздела</Alert>}
    >
      <Stack spacing={3}>
        <Typography variant="overline">Администрирование</Typography>
        {children}
      </Stack>
    </RequireRole>
  );
}
