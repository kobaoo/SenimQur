import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { RequireRole } from "@/features/auth";
import { BuildingListContainer } from "@/features/buildings";
import { REGISTRATION_ROLES } from "@/shared/config/roles";
import { LinkButton } from "@/shared/ui/LinkButton";

export const metadata: Metadata = { title: "Объекты" };

export default function BuildingsPage() {
  return (
    <Stack spacing={3}>
      <Stack
        direction="row"
        useFlexGap
        spacing={2}
        sx={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}
      >
        <Typography variant="h4" component="h1">
          Объекты
        </Typography>
        <RequireRole roles={REGISTRATION_ROLES}>
          <LinkButton href="/buildings/new">Подключить объект</LinkButton>
        </RequireRole>
      </Stack>
      <BuildingListContainer />
    </Stack>
  );
}
