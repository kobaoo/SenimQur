"use client";

import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useRef, type ReactNode } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { SENSOR_TYPE_LABELS } from "@/shared/config/labels";
import { SENSOR_DEFAULTS } from "@/shared/config/sensorDefaults";
import { normalizeIdentifier, type RegistrationValues } from "@/shared/schemas/registration";
import type { SensorType } from "@/shared/types";
import { newGateway, newSensor } from "../../lib/defaults";
import { IdentifierFieldContainer } from "../containers/IdentifierFieldContainer";
import { FieldGrid } from "../fields/FieldGrid";
import { FormTextField } from "../fields/FormTextField";

interface ItemCardProps {
  title: string;
  canRemove: boolean;
  onRemove: () => void;
  children: ReactNode;
}

function ItemCard({ title, canRemove, onRemove, children }: ItemCardProps) {
  return (
    <Paper variant="outlined" role="group" aria-label={title} sx={{ p: 2 }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="subtitle1" component="h4">
          {title}
        </Typography>
        <Button
          color="error"
          size="small"
          disabled={!canRemove}
          onClick={onRemove}
          aria-label={`Удалить: ${title}`}
        >
          Удалить
        </Button>
      </Stack>
      <FieldGrid>{children}</FieldGrid>
    </Paper>
  );
}

export function EquipmentStep() {
  const { control, getValues, setValue } = useFormContext<RegistrationValues>();
  const gateways = useFieldArray({ control, name: "equipment.gateways", keyName: "key" });
  const sensors = useFieldArray({ control, name: "equipment.sensors", keyName: "key" });
  const gatewayIds = useWatch({ control, name: "equipment.gateways" })
    .map((gateway) => normalizeIdentifier(gateway.id))
    .filter(Boolean);

  const addGatewayRef = useRef<HTMLButtonElement>(null);
  const addSensorRef = useRef<HTMLButtonElement>(null);

  const gatewayIdPaths = gateways.fields.map((_, i) => `equipment.gateways.${i}.id` as const);
  const serialPaths = sensors.fields.map((_, i) => `equipment.sensors.${i}.serial` as const);
  const sensorGatewayPaths = sensors.fields.map(
    (_, i) => `equipment.sensors.${i}.gatewayId` as const,
  );

  return (
    <Stack spacing={3}>
      <Stack spacing={2}>
        <Typography variant="h6" component="h3">
          Шлюзы
        </Typography>
        {gateways.fields.map((item, index) => (
          <ItemCard
            key={item.key}
            title={`Шлюз ${index + 1}`}
            canRemove={gateways.fields.length > 1}
            onRemove={() => {
              gateways.remove(index);
              addGatewayRef.current?.focus();
            }}
          >
            <IdentifierFieldContainer
              name={`equipment.gateways.${index}.id`}
              field="gatewayId"
              label="ID шлюза"
              hint="Например, GW-101"
              related={[...gatewayIdPaths, ...sensorGatewayPaths]}
            />
            <FormTextField name={`equipment.gateways.${index}.location`} label="Расположение" />
          </ItemCard>
        ))}
        <Button
          ref={addGatewayRef}
          variant="outlined"
          disabled={gateways.fields.length >= 10}
          onClick={() => gateways.append(newGateway())}
          sx={{ alignSelf: "flex-start" }}
        >
          Добавить шлюз
        </Button>
      </Stack>

      <Stack spacing={2}>
        <Typography variant="h6" component="h3">
          Датчики
        </Typography>
        {sensors.fields.map((item, index) => (
          <ItemCard
            key={item.key}
            title={`Датчик ${index + 1}`}
            canRemove={sensors.fields.length > 1}
            onRemove={() => {
              sensors.remove(index);
              addSensorRef.current?.focus();
            }}
          >
            <IdentifierFieldContainer
              name={`equipment.sensors.${index}.serial`}
              field="serial"
              label="Серийный номер"
              hint="Например, SQ-9001"
              related={serialPaths}
            />
            <FormTextField
              name={`equipment.sensors.${index}.type`}
              label="Тип датчика"
              select
              onValueChange={(type) =>
                setValue(
                  `equipment.sensors.${index}.sampleRateSec`,
                  SENSOR_DEFAULTS[type as SensorType].sampleRateSec,
                  { shouldValidate: true },
                )
              }
            >
              {Object.entries(SENSOR_TYPE_LABELS).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </FormTextField>
            <GatewaySelect index={index} gatewayIds={gatewayIds} />
            <FormTextField name={`equipment.sensors.${index}.location`} label="Место установки" />
            <FormTextField
              name={`equipment.sensors.${index}.sampleRateSec`}
              label="Период опроса, с"
              type="number"
            />
          </ItemCard>
        ))}
        <Button
          ref={addSensorRef}
          variant="outlined"
          disabled={sensors.fields.length >= 50}
          onClick={() =>
            sensors.append(newSensor(getValues("equipment.sensors").at(-1)?.gatewayId))
          }
          sx={{ alignSelf: "flex-start" }}
        >
          Добавить датчик
        </Button>
      </Stack>
    </Stack>
  );
}

function GatewaySelect({ index, gatewayIds }: { index: number; gatewayIds: string[] }) {
  const name = `equipment.sensors.${index}.gatewayId` as const;
  const value = useWatch<RegistrationValues, typeof name>({ name });
  // Шлюз могли переименовать или удалить: старое значение остаётся видимым, но помечено.
  const isMissing = value !== "" && !gatewayIds.includes(value);

  return (
    <FormTextField
      name={name}
      label="Шлюз"
      select
      hint={gatewayIds.length === 0 ? "Сначала укажите ID шлюза" : undefined}
    >
      {isMissing && (
        <MenuItem value={value} disabled>
          {value} (нет в списке)
        </MenuItem>
      )}
      {[...new Set(gatewayIds)].map((id) => (
        <MenuItem key={id} value={id}>
          {id}
        </MenuItem>
      ))}
    </FormTextField>
  );
}
