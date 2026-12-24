import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
  EXOGENOUS_INPUT_LABELS,
  SENSOR_TYPE_LABELS,
  STRUCTURE_LABELS,
} from "@/shared/config/labels";
import { SENSOR_DEFAULTS } from "@/shared/config/sensorDefaults";
import { normalizeIdentifier, type RegistrationValues } from "@/shared/schemas/registration";
import type { EngineerOption } from "@/shared/types";
import type { FormStep } from "../../lib/steps";

interface ReviewSummaryProps {
  values: RegistrationValues;
  engineers: EngineerOption[];
  onEdit: (step: FormStep) => void;
}

type Fact = [label: string, value: string | number];

export function ReviewSummary({ values, engineers, onEdit }: ReviewSummaryProps) {
  const { building, equipment, model, rules } = values;

  const sections: { step: FormStep; title: string; facts: Fact[] }[] = [
    {
      step: "building",
      title: "Объект",
      facts: [
        ["Название", building.name],
        ["Адрес", building.address],
        ["Тип конструкции", STRUCTURE_LABELS[building.structureType]],
        ["Этажность", building.storeys],
        ["Год постройки", building.yearBuilt],
        ["Сейсмичность, баллов", building.seismicZone],
        ["Реконструкция", (building.isReconstructed && building.reconstructionYear) || "Не было"],
      ],
    },
    {
      step: "equipment",
      title: "Шлюзы и датчики",
      facts: [
        ...equipment.gateways.map((g, i): Fact => [
          `Шлюз ${i + 1}`,
          `${normalizeIdentifier(g.id)}, ${g.location}`,
        ]),
        ...equipment.sensors.map((s, i): Fact => [
          `Датчик ${i + 1}`,
          `${normalizeIdentifier(s.serial)}, ${SENSOR_TYPE_LABELS[s.type]}, ${s.location}, шлюз ${s.gatewayId}, раз в ${s.sampleRateSec} с`,
        ]),
      ],
    },
    {
      step: "model",
      title: "Модель прогноза",
      facts: [
        ["Семейство", model.family],
        ["Горизонт", `${model.horizonHours} ч`],
        ["Интервал", `${model.level} %`],
        [
          "Внешние факторы",
          model.inputs.map((input) => EXOGENOUS_INPUT_LABELS[input]).join(", ") || "Не выбраны",
        ],
      ],
    },
    {
      step: "rules",
      title: "Правила предупреждений",
      facts: [
        ...rules.thresholds.map((t): Fact => [
          SENSOR_TYPE_LABELS[t.sensorType],
          `${t.fixedWarn} / ${t.fixedCritical} ${SENSOR_DEFAULTS[t.sensorType].unit}`,
        ]),
        ["Точек подряд (k)", rules.k],
        ["Инженер", engineers.find((e) => e.id === rules.engineerId)?.name ?? ""],
      ],
    },
  ];

  return (
    <Stack spacing={2}>
      {sections.map(({ step, title, facts }) => (
        <Paper key={step} variant="outlined" sx={{ p: 2 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="h6" component="h3">
              {title}
            </Typography>
            <Button size="small" onClick={() => onEdit(step)} aria-label={`Изменить: ${title}`}>
              Изменить
            </Button>
          </Stack>
          <Box
            component="dl"
            sx={{
              m: 0,
              display: "grid",
              columnGap: 2,
              rowGap: 0.5,
              gridTemplateColumns: { xs: "1fr", sm: "220px 1fr" },
              "& dt": { color: "text.secondary" },
              "& dd": { m: 0, overflowWrap: "anywhere" },
            }}
          >
            {facts.map(([label, value]) => [
              <dt key={`${label}-label`}>{label}</dt>,
              <dd key={label}>{value}</dd>,
            ])}
          </Box>
        </Paper>
      ))}
    </Stack>
  );
}
