"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import type { WarningAction } from "@/shared/types";
import { selectWarningsState } from "../store/selectors";
import { changeWarningStatus, fetchWarnings } from "../store/warningsSlice";

export function useWarnings() {
  const dispatch = useAppDispatch();
  const { items, status, error, updatingIds, actionError } = useAppSelector(selectWarningsState);

  const reload = useCallback(() => dispatch(fetchWarnings()), [dispatch]);
  const changeStatus = useCallback(
    (id: string, action: WarningAction) => dispatch(changeWarningStatus({ id, action })),
    [dispatch],
  );

  useEffect(() => {
    if (status === "idle") reload();
  }, [status, reload]);

  return { warnings: items, status, error, updatingIds, actionError, reload, changeStatus };
}
