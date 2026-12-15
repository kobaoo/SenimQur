"use client";

import { useAppSelector } from "@/core/store/hooks";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useWarnings } from "../../hooks/useWarnings";
import { selectNewWarningsCount } from "../../store/selectors";
import { NewWarningsCard } from "../presentational/NewWarningsCard";

export function NewWarningsContainer() {
  const { status, error, reload } = useWarnings();
  const count = useAppSelector(selectNewWarningsCount);

  return (
    <AsyncContent status={status} error={error} onRetry={reload} skeletonRows={2}>
      <NewWarningsCard count={count} />
    </AsyncContent>
  );
}
