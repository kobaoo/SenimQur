"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { fetchBuildingDetails } from "../store/buildingsSlice";

export function useBuildingDetails(id: string) {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.buildings.details);

  const reload = useCallback(() => dispatch(fetchBuildingDetails(id)), [dispatch, id]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { building: data, status, error, reload };
}
