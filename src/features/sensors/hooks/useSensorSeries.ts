"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { useQueryParams } from "@/shared/hooks/useQueryParams";
import { parseSeriesQuery } from "@/shared/lib/urlQuery";
import { fetchSensorSeries } from "../store/sensorsSlice";

export function useSensorSeries(buildingId: string, sensorId: string) {
  const dispatch = useAppDispatch();
  const { params, setParam } = useQueryParams();
  const query = useMemo(() => parseSeriesQuery(params), [params]);
  const { series, status, error } = useAppSelector((state) => state.sensors);
  // До начала запроса в store ещё лежит датчик, открытый раньше.
  const isStale = series !== null && series.sensor.id !== sensorId;

  const reload = useCallback(
    () => dispatch(fetchSensorSeries({ buildingId, sensorId, query })),
    [dispatch, buildingId, sensorId, query],
  );

  useEffect(() => {
    const request = reload();
    return () => request.abort();
  }, [reload]);

  return {
    series: isStale ? null : series,
    status: isStale ? ("loading" as const) : status,
    error,
    query,
    setParam,
    reload,
  };
}
