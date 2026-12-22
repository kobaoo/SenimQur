import type { QualityFlag, ReadingLogRow, SensorType } from "@/shared/types";

export const DEFAULT_ROW_COUNT = 10_000;
const MIN_ROW_COUNT = 100;
const MAX_ROW_COUNT = 20_000;
const MOVING_WINDOW = 24;

export interface AnalyzedReading extends ReadingLogRow {
  residual: number | null;
  isOutside: boolean;
  movingAverage: number | null;
}

export interface ReadingFilters {
  query: string;
  quality: QualityFlag | "all";
  sensorType: SensorType | "all";
  outsideOnly: boolean;
}

export type ReadingSortKey = "ts" | "serial" | "value" | "residual";

export interface ReadingSort {
  key: ReadingSortKey;
  direction: "asc" | "desc";
}

export interface ReadingsSummary {
  total: number;
  outside: number;
  /** Доля надёжных точек внутри интервала, 0–1. */
  coverage: number;
  meanAbsResidual: number;
}

export const INITIAL_READING_FILTERS: ReadingFilters = {
  query: "",
  quality: "all",
  sensorType: "all",
  outsideOnly: false,
};

export function normalizeRowCount(raw: string | null | undefined): number {
  const count = Math.round(Number(raw));
  if (!raw || !Number.isFinite(count)) return DEFAULT_ROW_COUNT;
  return Math.min(Math.max(count, MIN_ROW_COUNT), MAX_ROW_COUNT);
}

/** Остаток, выход за интервал и скользящее среднее за 24 предыдущих часа по каждому датчику. */
export function analyzeReadings(rows: ReadingLogRow[]): AnalyzedReading[] {
  const bySensor = new Map<string, ReadingLogRow[]>();
  for (const row of rows) {
    const list = bySensor.get(row.sensorId) ?? [];
    list.push(row);
    bySensor.set(row.sensorId, list);
  }

  const movingAverages = new Map<string, number | null>();
  for (const list of bySensor.values()) {
    // Строки идут от новых к старым, поэтому окно — это текущая и следующие 23 строки.
    for (let i = 0; i < list.length; i++) {
      let sum = 0;
      let count = 0;
      for (const row of list.slice(i, i + MOVING_WINDOW)) {
        if (row.value === null) continue;
        sum += row.value;
        count++;
      }
      movingAverages.set(list[i].id, count > 0 ? sum / count : null);
    }
  }

  return rows.map((row) => ({
    ...row,
    residual: row.value === null ? null : row.value - row.predicted,
    isOutside: row.value !== null && (row.value < row.lower || row.value > row.upper),
    movingAverage: movingAverages.get(row.id) ?? null,
  }));
}

export function filterReadings(rows: AnalyzedReading[], filters: ReadingFilters): AnalyzedReading[] {
  const query = filters.query.trim().toLowerCase();
  return rows.filter(
    (row) =>
      (filters.quality === "all" || row.quality === filters.quality) &&
      (filters.sensorType === "all" || row.sensorType === filters.sensorType) &&
      (!filters.outsideOnly || row.isOutside) &&
      `${row.serial} ${row.buildingName}`.toLowerCase().includes(query),
  );
}

function compareNullable(a: number | null, b: number | null): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a - b;
}

export function sortReadings(rows: AnalyzedReading[], sort: ReadingSort): AnalyzedReading[] {
  const sign = sort.direction === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    switch (sort.key) {
      case "ts":
        return sign * a.ts.localeCompare(b.ts);
      case "serial":
        return sign * a.serial.localeCompare(b.serial);
      case "value":
        return sign * compareNullable(a.value, b.value);
      case "residual":
        return sign * compareNullable(a.residual, b.residual);
    }
  });
}

export function summarizeReadings(rows: AnalyzedReading[]): ReadingsSummary {
  const reliable = rows.filter((row) => row.quality === "ok" && row.residual !== null);
  const outside = reliable.filter((row) => row.isOutside).length;
  const absSum = reliable.reduce((sum, row) => sum + Math.abs(row.residual!), 0);
  return {
    total: rows.length,
    outside,
    coverage: reliable.length > 0 ? 1 - outside / reliable.length : 0,
    meanAbsResidual: reliable.length > 0 ? absSum / reliable.length : 0,
  };
}
