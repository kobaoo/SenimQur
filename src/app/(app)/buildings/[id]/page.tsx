import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { RequireRole } from "@/features/auth";
import { BuildingDetailsContainer } from "@/features/buildings";
import { WarningListContainer } from "@/features/warnings";
import { WARNING_ROLES } from "@/shared/config/roles";

export const metadata: Metadata = { title: "Карточка объекта" };

export default async function BuildingPage({ params }: PageProps<"/buildings/[id]">) {
  const { id } = await params;

  return (
    <Stack spacing={3}>
      <BuildingDetailsContainer buildingId={id} />
      <RequireRole roles={WARNING_ROLES}>
        <Typography variant="h5" component="h2">
          Предупреждения
        </Typography>
        <WarningListContainer buildingId={id} />
      </RequireRole>
    </Stack>
  );
}
