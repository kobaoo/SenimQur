import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { EXOGENOUS_INPUT_LABELS, STRUCTURE_LABELS } from "@/shared/config/labels";
import { formatDateTime } from "@/shared/lib/format";
import type { BuildingDetails, EdgeNode, MonitoringConfig } from "@/shared/types";

function describeGateway({ id, status, lastSeen }: EdgeNode): string {
  if (!lastSeen) return `${id}: ещё не выходил на связь`;
  return `${id}: ${status === "online" ? "на связи" : "нет связи"}, ${formatDateTime(lastSeen)}`;
}

function describeMonitoring({ family, horizonHours, level, inputs, k }: MonitoringConfig): string {
  const inputNames = inputs.map((input) => EXOGENOUS_INPUT_LABELS[input].toLowerCase());
  return [`${family}, ${horizonHours} ч, ${level} %`, `k = ${k}`, ...inputNames].join(", ");
}

export function BuildingDetailsCard({ building }: { building: BuildingDetails }) {
  const { gateways, reconstructionYear, monitoring } = building;
  const facts: [string, string | number][] = [
    ["Адрес", building.address],
    ["Тип конструкции", STRUCTURE_LABELS[building.structureType]],
    ["Этажей", building.storeys],
    ["Год постройки", building.yearBuilt],
    ["Сейсмичность, баллов", building.seismicZone],
    ["Инженер", building.engineerName],
    [gateways.length > 1 ? "Шлюзы" : "Шлюз", gateways.map(describeGateway).join("; ")],
    ["Новые предупреждения", building.newWarningsCount],
  ];
  if (reconstructionYear) facts.push(["Год реконструкции", reconstructionYear]);
  if (monitoring) facts.push(["Модель прогноза", describeMonitoring(monitoring)]);

  return (
    <Paper sx={{ p: 3 }}>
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
