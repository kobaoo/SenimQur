"use client";

import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useFormContext } from "react-hook-form";
import { SENSOR_TYPE_LABELS } from "@/shared/config/labels";
import { SENSOR_DEFAULTS } from "@/shared/config/sensorDefaults";
import type { RegistrationValues } from "@/shared/schemas/registration";
import type { EngineerOption } from "@/shared/types";
import { FieldGrid } from "../fields/FieldGrid";
import { FormTextField } from "../fields/FormTextField";

export function RulesStep({ engineers }: { engineers: EngineerOption[] }) {
  const { getValues } = useFormContext<RegistrationValues>();

  return (
    <Stack spacing={3}>
      {getValues("rules.thresholds").map(({ sensorType }, index) => {
        const { unit } = SENSOR_DEFAULTS[sensorType];
        return (
          <Stack
            key={sensorType}
            spacing={2}
            role="group"
            aria-label={SENSOR_TYPE_LABELS[sensorType]}
          >
            <Typography variant="h6" component="h3">
              {SENSOR_TYPE_LABELS[sensorType]}
            </Typography>
            <FieldGrid>
              <FormTextField
                name={`rules.thresholds.${index}.fixedWarn`}
                label={`Предупредительный порог, ${unit}`}
                type="number"
                related={[`rules.thresholds.${index}.fixedCritical`]}
              />
              <FormTextField
                name={`rules.thresholds.${index}.fixedCritical`}
                label={`Критический порог, ${unit}`}
                type="number"
              />
            </FieldGrid>
          </Stack>
        );
      })}
      <FieldGrid>
        <FormTextField
          name="rules.k"
          label="Точек подряд вне интервала (k)"
          type="number"
          hint="После стольких выходов подряд отклонение считается устойчивым"
        />
        <FormTextField name="rules.engineerId" label="Ответственный инженер" select>
          {engineers.map(({ id, name }) => (
            <MenuItem key={id} value={id}>
              {name}
            </MenuItem>
          ))}
        </FormTextField>
      </FieldGrid>
    </Stack>
  );
}
