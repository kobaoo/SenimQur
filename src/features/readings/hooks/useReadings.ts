"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { selectReadingsState } from "../store/selectors";
import { fetchReadings } from "../store/readingsSlice";

export function useReadings(rows: number) {
  const dispatch = useAppDispatch();
  const { items, status, error, rows: loadedRows } = useAppSelector(selectReadingsState);

  const reload = useCallback(() => dispatch(fetchReadings(rows)), [dispatch, rows]);

  useEffect(() => {
    if (status === "idle" || (status !== "loading" && loadedRows !== rows)) reload();
  }, [status, loadedRows, rows, reload]);

  return { readings: items, status, error, reload };
}
