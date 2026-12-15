"use client";

import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useWarnings } from "../../hooks/useWarnings";
import { WarningTable } from "../presentational/WarningTable";

/** Все доступные предупреждения или только по одному объекту, если передан buildingId. */
export function WarningListContainer({ buildingId }: { buildingId?: string }) {
  const { warnings, status, error, updatingIds, actionError, reload, changeStatus } =
    useWarnings();

  const visible = buildingId
    ? warnings.filter((warning) => warning.buildingId === buildingId)
    : warnings;

  return (
    <AsyncContent status={status} error={error} onRetry={reload}>
      <Stack spacing={2}>
        {actionError && <Alert severity="error">{actionError}</Alert>}
        <WarningTable warnings={visible} updatingIds={updatingIds} onAction={changeStatus} />
      </Stack>
    </AsyncContent>
  );
}
