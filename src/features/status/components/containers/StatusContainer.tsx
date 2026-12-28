"use client";

import { useEffect, useState } from "react";
import { toApiErrorInfo } from "@/core/api/client";
import type { BuildingStatus, RequestStatus } from "@/shared/types";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { statusService } from "../../services/statusService";
import { StatusView } from "../presentational/StatusView";

export function StatusContainer({ id }: { id: string }) {
  const [building, setBuilding] = useState<BuildingStatus | null>(null);
  const [status, setStatus] = useState<RequestStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    statusService.getById(id, controller.signal).then(
      (data) => {
        setBuilding(data);
        setStatus("succeeded");
      },
      (cause) => {
        if (controller.signal.aborted) return;
        setError(toApiErrorInfo(cause).message);
        setStatus("failed");
      },
    );
    return () => controller.abort();
  }, [id, attempt]);

  function retry() {
    setStatus("loading");
    setAttempt((count) => count + 1);
  }

  return (
    <AsyncContent status={status} error={error} onRetry={retry} skeletonRows={6}>
      {building && <StatusView building={building} />}
    </AsyncContent>
  );
}
