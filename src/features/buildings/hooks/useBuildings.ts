"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { fetchBuildings } from "../store/buildingsSlice";
import { selectBuildings } from "../store/selectors";

/** Список объектов: загружает его при первом обращении и отдаёт состояние запроса. */
export function useBuildings() {
  const dispatch = useAppDispatch();
  const buildings = useAppSelector(selectBuildings);
  const status = useAppSelector((state) => state.buildings.status);
  const error = useAppSelector((state) => state.buildings.error);

  const reload = useCallback(() => dispatch(fetchBuildings()), [dispatch]);

  useEffect(() => {
    if (status === "idle") reload();
  }, [status, reload]);

  return { buildings, status, error, reload };
}
