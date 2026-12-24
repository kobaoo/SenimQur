"use client";

import Checkbox from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import FormHelperText from "@mui/material/FormHelperText";
import FormLabel from "@mui/material/FormLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import { useController, useFormContext } from "react-hook-form";
import { EXOGENOUS_INPUT_LABELS } from "@/shared/config/labels";
import type { RegistrationValues } from "@/shared/schemas/registration";
import type { ExogenousInput, ModelFamily } from "@/shared/types";
import { FieldGrid } from "../fields/FieldGrid";
import { FormTextField } from "../fields/FormTextField";

const FAMILIES: ModelFamily[] = ["MLP", "CNN", "LSTM", "Transformer", "GNN", "PINN"];
const INPUTS = Object.keys(EXOGENOUS_INPUT_LABELS) as ExogenousInput[];

export function ModelStep() {
  return (
    <Stack spacing={3}>
      <FieldGrid>
        <FormTextField
          name="model.family"
          label="Семейство модели"
          select
          hint="Пока прогноз строит заглушка вместо нейросети"
        >
          {FAMILIES.map((family) => (
            <MenuItem key={family} value={family}>
              {family}
            </MenuItem>
          ))}
        </FormTextField>
        <FormTextField name="model.horizonHours" label="Горизонт прогноза, ч" type="number" />
        <FormTextField name="model.level" label="Интервал предсказания" select>
          <MenuItem value={90}>90 %</MenuItem>
          <MenuItem value={95}>95 %</MenuItem>
        </FormTextField>
      </FieldGrid>
      <InputsField />
    </Stack>
  );
}

function InputsField() {
  const { control } = useFormContext<RegistrationValues>();
  const { field, fieldState } = useController({ control, name: "model.inputs" });
  const error = fieldState.error?.message;

  function toggle(input: ExogenousInput) {
    const next = field.value.includes(input)
      ? field.value.filter((item) => item !== input)
      : [...field.value, input];
    field.onChange(next);
    field.onBlur();
  }

  return (
    <FormControl component="fieldset" error={Boolean(error)} aria-describedby="model-inputs-help">
      <FormLabel component="legend">Внешние факторы для прогноза</FormLabel>
      <FormGroup row>
        {INPUTS.map((input, index) => (
          <FormControlLabel
            key={input}
            label={EXOGENOUS_INPUT_LABELS[input]}
            control={
              <Checkbox
                checked={field.value.includes(input)}
                onChange={() => toggle(input)}
                slotProps={{ input: { ref: index === 0 ? field.ref : undefined } }}
              />
            }
          />
        ))}
      </FormGroup>
      <FormHelperText id="model-inputs-help" role={error ? "alert" : undefined} sx={{ ml: 0 }}>
        {error ??
          "Температуре и влажности нужен датчик температуры и влажности, нагрузке — тензодатчик"}
      </FormHelperText>
    </FormControl>
  );
}
