"use client";

import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { lazy, Suspense, useCallback, useMemo, useState } from "react";
import { useDebounce } from "@/shared/hooks/useDebounce";
import {
  analyzeReadings,
  filterReadings,
  INITIAL_READING_FILTERS,
  sortReadings,
  summarizeReadings,
  type ReadingFilters,
  type ReadingSort,
  type ReadingSortKey,
} from "@/shared/lib/readingsAnalysis";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useReadings } from "../../hooks/useReadings";
import { ReadingsFilters } from "../presentational/ReadingsFilters";
import { ReadingsSummaryBar } from "../presentational/ReadingsSummaryBar";
import { ReadingsTable } from "../presentational/ReadingsTable";

const SensorChart = lazy(() =>
  import("../presentational/SensorChart").then((module) => ({ default: module.SensorChart })),
);

export function ReadingsLogContainer({ rows }: { rows: number }) {
  const { readings, status, error, reload } = useReadings(rows);
  const [filters, setFilters] = useState<ReadingFilters>(INITIAL_READING_FILTERS);
  const [sort, setSort] = useState<ReadingSort>({ key: "ts", direction: "desc" });
  const [selectedSensorId, setSelectedSensorId] = useState<string | null>(null);

  const query = useDebounce(filters.query);
  const { quality, sensorType, outsideOnly } = filters;

  const analyzed = useMemo(() => analyzeReadings(readings), [readings]);
  const visible = useMemo(
    () => sortReadings(filterReadings(analyzed, { query, quality, sensorType, outsideOnly }), sort),
    [analyzed, query, quality, sensorType, outsideOnly, sort],
  );
  const summary = useMemo(() => summarizeReadings(visible), [visible]);
  const chartPoints = useMemo(
    () => analyzed.filter((row) => row.sensorId === selectedSensorId).reverse(),
    [analyzed, selectedSensorId],
  );

  const handleSort = useCallback((key: ReadingSortKey) => {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === "desc" ? "asc" : "desc",
    }));
  }, []);

  const handleSelect = useCallback((sensorId: string) => {
    setSelectedSensorId((current) => (current === sensorId ? null : sensorId));
  }, []);

  return (
    <AsyncContent status={status} error={error} onRetry={reload}>
      <Stack spacing={2}>
        <ReadingsFilters filters={filters} onChange={setFilters} />
        <ReadingsSummaryBar summary={summary} />
        {chartPoints.length > 0 ? (
          <Suspense fallback={<Skeleton variant="rounded" height={316} />}>
            <SensorChart
              title={`Датчик ${chartPoints[0].serial}: измерение и прогноз`}
              points={chartPoints}
            />
          </Suspense>
        ) : (
          <Typography color="text.secondary">
            Нажмите на строку, чтобы построить график датчика.
          </Typography>
        )}
        <ReadingsTable
          rows={visible}
          sort={sort}
          selectedSensorId={selectedSensorId}
          onSort={handleSort}
          onSelect={handleSelect}
        />
      </Stack>
    </AsyncContent>
  );
}
