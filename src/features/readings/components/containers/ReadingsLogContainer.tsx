"use client";

import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useMemo, useState } from "react";
import {
  analyzeReadings,
  filterReadings,
  INITIAL_READING_FILTERS,
  sortReadings,
  summarizeReadings,
  type ReadingFilters,
  type ReadingSort,
} from "@/shared/lib/readingsAnalysis";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useReadings } from "../../hooks/useReadings";
import { ReadingsFilters } from "../presentational/ReadingsFilters";
import { ReadingsSummaryBar } from "../presentational/ReadingsSummaryBar";
import { ReadingsTable } from "../presentational/ReadingsTable";
import { SensorChart } from "../presentational/SensorChart";

export function ReadingsLogContainer({ rows }: { rows: number }) {
  const { readings, status, error, reload } = useReadings(rows);
  const [filters, setFilters] = useState<ReadingFilters>(INITIAL_READING_FILTERS);
  const [sort, setSort] = useState<ReadingSort>({ key: "ts", direction: "desc" });
  const [selectedSensorId, setSelectedSensorId] = useState<string | null>(null);

  const analyzed = useMemo(() => analyzeReadings(readings), [readings]);
  const visible = useMemo(
    () => sortReadings(filterReadings(analyzed, filters), sort),
    [analyzed, filters, sort],
  );
  const summary = useMemo(() => summarizeReadings(visible), [visible]);
  const chartPoints = useMemo(
    () => analyzed.filter((row) => row.sensorId === selectedSensorId).reverse(),
    [analyzed, selectedSensorId],
  );

  return (
    <AsyncContent status={status} error={error} onRetry={reload}>
      <Stack spacing={2}>
        <ReadingsFilters filters={filters} onChange={setFilters} />
        <ReadingsSummaryBar summary={summary} />
        {chartPoints.length > 0 ? (
          <SensorChart
            title={`Датчик ${chartPoints[0].serial}: измерение и прогноз`}
            points={chartPoints}
          />
        ) : (
          <Typography color="text.secondary">
            Нажмите на строку, чтобы построить график датчика.
          </Typography>
        )}
        <ReadingsTable
          rows={visible}
          sort={sort}
          selectedSensorId={selectedSensorId}
          onSort={(key) =>
            setSort({
              key,
              direction: sort.key === key && sort.direction === "desc" ? "asc" : "desc",
            })
          }
          onSelect={(sensorId) => setSelectedSensorId(sensorId)}
        />
      </Stack>
    </AsyncContent>
  );
}
