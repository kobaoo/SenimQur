import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { CONDITION_ORDER } from "@/shared/config/conditionCategories";
import { formatDateTime, formatDay } from "@/shared/lib/format";
import type { BuildingStatus } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";

const percent = (share: number) => `${Math.round(share * 100)} %`;

export function StatusView({ building }: { building: BuildingStatus }) {
  const { name, address, condition, assessedAt, sensorCounts, week } = building;

  return (
    <Stack spacing={3}>
      <div>
        <Typography variant="h4" component="h1">
          {name}
        </Typography>
        <Typography color="textSecondary">{address}</Typography>
      </div>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" component="h2" gutterBottom>
          Техническое состояние
        </Typography>
        <ConditionBadge category={condition} size="medium" />
        <Typography sx={{ mt: 2 }}>
          {assessedAt ? `Последние данные: ${formatDateTime(assessedAt)}` : "Показаний ещё не было"}
        </Typography>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" component="h2" gutterBottom>
          Датчики по категориям
        </Typography>
        <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: "none" }}>
          {CONDITION_ORDER.filter((category) => sensorCounts[category] > 0).map((category) => (
            <li key={category}>
              <ConditionBadge category={category} /> {sensorCounts[category]}
            </li>
          ))}
        </Stack>
      </Paper>

      {week.length > 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            Измерения в пределах прогноза, 7 дней
          </Typography>
          <Stack component="ul" spacing={1} sx={{ m: 0, p: 0, listStyle: "none" }}>
            {week.map(({ ts, insideShare }) => (
              <Box
                component="li"
                key={ts}
                sx={{
                  display: "grid",
                  gridTemplateColumns: "56px 1fr 56px",
                  gap: 1,
                  alignItems: "center",
                }}
              >
                <span>{formatDay(ts)}</span>
                <Box sx={{ height: 16, borderRadius: "var(--radius-sm)", bgcolor: "action.hover" }}>
                  <Box
                    sx={{ height: "100%", borderRadius: "var(--radius-sm)", bgcolor: "primary.main" }}
                    style={{ width: percent(insideShare).replace(" ", "") }}
                  />
                </Box>
                <span>{percent(insideShare)}</span>
              </Box>
            ))}
          </Stack>
        </Paper>
      )}

      <Typography variant="body2" color="textSecondary">
        Данные синтетические. Прогноз строит заглушка вместо нейросети, оценка не заменяет
        техническое обследование.
      </Typography>
    </Stack>
  );
}
