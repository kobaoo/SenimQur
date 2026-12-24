"use client";

import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import { useWatch } from "react-hook-form";
import type { IdentifierField, RegistrationValues } from "@/shared/schemas/registration";
import { useAvailabilityCheck } from "../../hooks/useAvailabilityCheck";
import { FormTextField, type FormTextFieldProps } from "../fields/FormTextField";

interface IdentifierFieldContainerProps extends Pick<
  FormTextFieldProps,
  "label" | "hint" | "related"
> {
  name: `equipment.gateways.${number}.id` | `equipment.sensors.${number}.serial`;
  field: IdentifierField;
}

export function IdentifierFieldContainer({
  name,
  field,
  hint,
  ...fieldProps
}: IdentifierFieldContainerProps) {
  const value = useWatch<RegistrationValues, typeof name>({ name });
  const { status, retry } = useAvailabilityCheck(field, value);

  const view = {
    idle: { hint },
    checking: {
      hint: "Проверяем, свободен ли номер…",
      icon: <CircularProgress size={20} aria-hidden />,
    },
    available: {
      hint: "Номер свободен",
      icon: <CheckCircleOutlined color="success" aria-hidden />,
    },
    taken: { error: "Этот номер уже зарегистрирован" },
    error: {
      error: "Не удалось проверить номер",
      icon: (
        <Button size="small" onClick={retry}>
          Повторить
        </Button>
      ),
    },
  }[status] as { hint?: string; error?: string; icon?: React.ReactNode };

  return (
    <FormTextField
      {...fieldProps}
      name={name}
      hint={view.hint && <span role="status">{view.hint}</span>}
      externalError={view.error}
      endAdornment={view.icon}
    />
  );
}
