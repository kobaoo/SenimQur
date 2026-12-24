"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { identifierSchemas, type IdentifierField } from "@/shared/schemas/registration";
import { checkIdentifier, checkKey } from "../store/registrationSlice";

const DEBOUNCE_MS = 450;

/** Проверяет на сервере, свободен ли идентификатор. Неверный формат на сервер не уходит. */
export function useAvailabilityCheck(field: IdentifierField, rawValue: string) {
  const dispatch = useAppDispatch();
  const value = identifierSchemas[field].safeParse(rawValue).data;
  const debouncedValue = useDebounce(value, DEBOUNCE_MS);

  const check = useAppSelector((state) =>
    value ? state.registration.checks[checkKey({ field, value })] : undefined,
  );

  useEffect(() => {
    if (!debouncedValue) return;
    const request = dispatch(checkIdentifier({ field, value: debouncedValue }));
    return () => request.abort();
  }, [dispatch, field, debouncedValue]);

  const retry = useCallback(() => {
    if (value) dispatch(checkIdentifier({ field, value }));
  }, [dispatch, field, value]);

  // Пока идёт пауза debounce, ответа ещё нет, но значение уже считается непроверенным.
  const status = value ? (check?.status ?? "checking") : "idle";
  return { status, retry };
}
