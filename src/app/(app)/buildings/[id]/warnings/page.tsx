import Alert from "@mui/material/Alert";
import type { Metadata } from "next";
import { RequireRole } from "@/features/auth";
import { WarningListContainer } from "@/features/warnings";
import { WARNING_ROLES } from "@/shared/config/roles";

export const metadata: Metadata = { title: "Предупреждения объекта" };

export default async function BuildingWarningsPage({
  params,
}: PageProps<"/buildings/[id]/warnings">) {
  const { id } = await params;

  return (
    <RequireRole
      roles={WARNING_ROLES}
      fallback={<Alert severity="warning">Недостаточно прав для просмотра раздела</Alert>}
    >
      <WarningListContainer buildingId={id} />
    </RequireRole>
  );
}
