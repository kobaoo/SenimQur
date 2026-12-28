"use client";

import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { memo } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDateTime } from "@/shared/lib/format";
import type { SeriesPoint } from "@/shared/types";

interface SensorChartProps {
  title: string;
  points: SeriesPoint[];
  /** Уровень интервала предсказания, %. */
  level?: number;
}

export const SensorChart = memo(function SensorChart({
  title,
  points,
  level = 95,
}: SensorChartProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="subtitle1" component="h2" gutterBottom>
        {title}
      </Typography>
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={points}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="ts" tickFormatter={formatDateTime} minTickGap={60} stroke="var(--color-text-muted)" />
          <YAxis
            domain={["auto", "auto"]}
            width={70}
            stroke="var(--color-text-muted)"
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
            labelFormatter={(ts) => formatDateTime(String(ts))}
          />
          <Legend />
          <Area
            name={`Интервал ${level} %`}
            dataKey={(point: SeriesPoint) => [point.lower, point.upper]}
            fill="var(--color-interval-band)"
            fillOpacity={0.2}
            stroke="none"
            isAnimationActive={false}
          />
          <Line
            name="Прогноз"
            dataKey="predicted"
            stroke="var(--color-chart-forecast)"
            strokeDasharray="4 4"
            dot={false}
            isAnimationActive={false}
          />
          <Line
            name="Измерение"
            dataKey="value"
            stroke="var(--color-chart-measured)"
            dot={false}
            connectNulls={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </Paper>
  );
});
