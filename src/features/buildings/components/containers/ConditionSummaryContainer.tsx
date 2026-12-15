"use client";

import { useAppSelector } from "@/core/store/hooks";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useBuildings } from "../../hooks/useBuildings";
import { selectConditionCounts } from "../../store/selectors";
import { ConditionSummary } from "../presentational/ConditionSummary";

export function ConditionSummaryContainer() {
  const { status, error, reload } = useBuildings();
  const counts = useAppSelector(selectConditionCounts);

  return (
    <AsyncContent status={status} error={error} onRetry={reload} skeletonRows={2}>
      <ConditionSummary counts={counts} />
    </AsyncContent>
  );
}
