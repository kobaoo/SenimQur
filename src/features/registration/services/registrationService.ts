import { apiRequest } from "@/core/api/client";
import type { IdentifierField, RegistrationValues } from "@/shared/schemas/registration";
import type { BuildingSummary, EngineerOption } from "@/shared/types";

export const registrationService = {
  getEngineers: () => apiRequest<EngineerOption[]>("/api/engineers"),
  checkIdentifier: (field: IdentifierField, value: string, signal: AbortSignal) =>
    apiRequest<{ available: boolean }>(
      `/api/availability?${new URLSearchParams({ field, value })}`,
      { signal },
    ),
  register: (values: RegistrationValues) =>
    apiRequest<BuildingSummary>("/api/buildings", { method: "POST", body: values }),
};
