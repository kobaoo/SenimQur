import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { STRUCTURE_LABELS } from "@/shared/config/labels";
import { formatDateTime } from "@/shared/lib/format";
import type { BuildingDetails } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";

export function BuildingDetailsCard({ building }: { building: BuildingDetails }) {
  const { gateway } = building;
  const facts = [
    ["Адрес", building.address],
    ["Тип конструкции", STRUCTURE_LABELS[building.structureType]],
    ["Этажей", building.storeys],
    ["Год постройки", building.yearBuilt],
    ["Сейсмичность, баллов", building.seismicZone],
    ["Инженер", building.engineerName],
    [
      "Шлюз",
      `${gateway.status === "online" ? "На связи" : "Нет связи"}, ${formatDateTime(gateway.lastSeen)}`,
    ],
    ["Новые предупреждения", building.newWarningsCount],
  ];

  return (
    <Paper sx={{ p: 3 }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: "center", flexWrap: "wrap", mb: 2 }}>
        <Typography variant="h4" component="h1">
          {building.name}
        </Typography>
        <ConditionBadge category={building.condition} />
      </Stack>
      <Box
        component="dl"
        sx={{
          m: 0,
          display: "grid",
          gap: 2,
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
        }}
      >
        {facts.map(([label, value]) => (
          <div key={label}>
            <Typography component="dt" variant="body2" color="text.secondary">
              {label}
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {value}
            </Typography>
          </div>
        ))}
      </Box>
    </Paper>
  );
}
