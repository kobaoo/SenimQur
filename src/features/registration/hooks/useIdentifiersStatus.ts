"use client";

import { useWatch } from "react-hook-form";
import { useAppSelector } from "@/core/store/hooks";
import {
  identifierSchemas,
  type IdentifierField,
  type RegistrationValues,
} from "@/shared/schemas/registration";
import { checkKey } from "../store/registrationSlice";
import type { CheckStatus } from "../types";

const PRIORITY: CheckStatus[] = ["taken", "error", "checking"];

/** Общий итог по всем шлюзам и датчикам формы: худший из статусов. */
export function useIdentifiersStatus(): CheckStatus {
  const { gateways, sensors } = useWatch<RegistrationValues, "equipment">({ name: "equipment" });
  const checks = useAppSelector((state) => state.registration.checks);

  const statusOf = (field: IdentifierField, rawValue: string): CheckStatus => {
    const value = identifierSchemas[field].safeParse(rawValue).data;
    // Ошибку формата покажет схема при нажатии «Далее».
    if (!value) return "available";
    return checks[checkKey({ field, value })]?.status ?? "checking";
  };

  const statuses = [
    ...gateways.map((gateway) => statusOf("gatewayId", gateway.id)),
    ...sensors.map((sensor) => statusOf("serial", sensor.serial)),
  ];
  return PRIORITY.find((status) => statuses.includes(status)) ?? "available";
}
