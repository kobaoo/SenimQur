"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { fetchBuildingDetails } from "../store/buildingsSlice";
import { selectBuildingDetails } from "../store/selectors";

export function useBuildingDetails(id: string) {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector(selectBuildingDetails);
  // До начала запроса в store ещё лежит объект, открытый раньше.
  const isStale = data !== null && data.id !== id;

  const reload = useCallback(() => dispatch(fetchBuildingDetails(id)), [dispatch, id]);

  useEffect(() => {
    const request = reload();
    return () => request.abort();
  }, [reload]);

  return {
    building: isStale ? null : data,
    status: isStale ? ("loading" as const) : status,
    error,
    reload,
  };
}
