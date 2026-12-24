import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Stack from "@mui/material/Stack";
import type { BuildingSummary } from "@/shared/types";
import { LinkButton } from "@/shared/ui/LinkButton";

export function RegistrationSuccess({ building }: { building: BuildingSummary }) {
  return (
    <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
      <Alert severity="success">
        <AlertTitle>Объект «{building.name}» подключён</AlertTitle>
        Датчиков: {building.sensorCount}. Показания появятся, когда шлюз выйдет на связь.
      </Alert>
      <LinkButton href={`/buildings/${building.id}`}>Открыть карточку объекта</LinkButton>
    </Stack>
  );
}
