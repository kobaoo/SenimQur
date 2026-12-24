"use client";

import TextField, { type TextFieldProps } from "@mui/material/TextField";
import type { ReactNode } from "react";
import { useController, useFormContext, type FieldPath } from "react-hook-form";
import type { RegistrationValues } from "@/shared/schemas/registration";

export interface FormTextFieldProps {
  name: FieldPath<RegistrationValues>;
  label: string;
  type?: "text" | "number";
  hint?: ReactNode;
  /** Поля, правильность которых зависит от этого: их видимые ошибки перепроверяются. */
  related?: FieldPath<RegistrationValues>[];
  /** Ошибка не из схемы, например «номер занят». */
  externalError?: string;
  endAdornment?: ReactNode;
  select?: boolean;
  onValueChange?: (value: string) => void;
  inputProps?: Record<string, string | number>;
  sx?: TextFieldProps["sx"];
  children?: ReactNode;
}

export function FormTextField({
  name,
  label,
  type = "text",
  hint,
  related = [],
  externalError,
  endAdornment,
  select = false,
  onValueChange,
  inputProps,
  sx,
  children,
}: FormTextFieldProps) {
  const { control, trigger, getFieldState } = useFormContext<RegistrationValues>();
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message ?? externalError;

  function handleChange(text: string) {
    field.onChange(type === "number" ? (text === "" ? null : Number(text)) : text);
    onValueChange?.(text);
    // «Далее» показывает ошибки и у нетронутых полей: они должны исчезать сразу при исправлении.
    const shownErrors = [name, ...related].filter((path) => getFieldState(path).invalid);
    if (shownErrors.length > 0) trigger(shownErrors);
  }

  return (
    <TextField
      id={name}
      name={name}
      label={label}
      type={type}
      select={select}
      required
      fullWidth
      value={field.value ?? ""}
      onChange={(event) => handleChange(event.target.value)}
      onBlur={field.onBlur}
      inputRef={field.ref}
      error={Boolean(error)}
      helperText={error ?? hint}
      slotProps={{
        input: { endAdornment },
        htmlInput: type === "number" ? { step: "any", ...inputProps } : inputProps,
        formHelperText: { role: error ? "alert" : undefined },
      }}
      sx={sx}
    >
      {children}
    </TextField>
  );
}
