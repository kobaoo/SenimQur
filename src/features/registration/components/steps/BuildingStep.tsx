"use client";

import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { STRUCTURE_LABELS } from "@/shared/config/labels";
import type { RegistrationValues } from "@/shared/schemas/registration";
import { FieldGrid } from "../fields/FieldGrid";
import { FormTextField } from "../fields/FormTextField";

export function BuildingStep() {
  const { control } = useFormContext<RegistrationValues>();
  const isReconstructed = useWatch({ control, name: "building.isReconstructed" });

  return (
    <FieldGrid>
      <FormTextField name="building.name" label="Название объекта" />
      <FormTextField name="building.address" label="Адрес" />
      <FormTextField name="building.structureType" label="Тип конструкции" select>
        {Object.entries(STRUCTURE_LABELS).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </FormTextField>
      <FormTextField name="building.storeys" label="Этажность" type="number" />
      <FormTextField
        name="building.yearBuilt"
        label="Год постройки"
        type="number"
        related={["building.reconstructionYear"]}
      />
      <FormTextField
        name="building.seismicZone"
        label="Сейсмичность, баллов"
        type="number"
        hint="От 1 до 12"
      />
      <Controller
        control={control}
        name="building.isReconstructed"
        render={({ field: { value, ref, ...field } }) => (
          <FormControlLabel
            label="Была реконструкция"
            control={<Checkbox {...field} checked={value} slotProps={{ input: { ref } }} />}
          />
        )}
      />
      {isReconstructed && (
        <FormTextField
          name="building.reconstructionYear"
          label="Год реконструкции"
          type="number"
          hint="Не раньше года постройки"
        />
      )}
    </FieldGrid>
  );
}
