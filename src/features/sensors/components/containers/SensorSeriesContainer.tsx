"use client";

import Alert from "@mui/material/Alert";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import { lazy, Suspense } from "react";
import { SENSOR_TYPE_LABELS } from "@/shared/config/labels";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useSensorSeries } from "../../hooks/useSensorSeries";
import { SeriesFilters } from "../presentational/SeriesFilters";

const SensorChart = lazy(() =>
  import("@/shared/ui/SensorChart").then((module) => ({ default: module.SensorChart })),
);

interface SensorSeriesContainerProps {
  buildingId: string;
  sensorId: string;
}

export function SensorSeriesContainer({ buildingId, sensorId }: SensorSeriesContainerProps) {
  const { series, status, error, query, setParam, reload } = useSensorSeries(buildingId, sensorId);

  return (
    <Stack spacing={2}>
      <SeriesFilters
        days={query.days}
        level={query.level}
        onDaysChange={(days) => setParam("days", String(days))}
        onLevelChange={(level) => setParam("level", String(level))}
      />
      <AsyncContent status={status} error={error} onRetry={reload} skeletonRows={6}>
        {series?.points.length === 0 && (
          <Alert severity="info">Датчик зарегистрирован, но показаний от него ещё не было</Alert>
        )}
        {series && series.points.length > 0 && (
          <Suspense fallback={<Skeleton variant="rounded" height={320} />}>
            <SensorChart
              title={`${series.sensor.serial} — ${SENSOR_TYPE_LABELS[series.sensor.type]}, ${series.sensor.unit}`}
              points={series.points}
              level={query.level}
            />
          </Suspense>
        )}
      </AsyncContent>
    </Stack>
  );
}
