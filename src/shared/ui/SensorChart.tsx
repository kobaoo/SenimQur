"use client";

import Paper from "@mui/material/Paper";
import { useTheme } from "@mui/material/styles";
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
  const { palette } = useTheme();
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography variant="subtitle1" component="h2" gutterBottom>
        {title}
      </Typography>
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={points}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="ts" tickFormatter={formatDateTime} minTickGap={60} />
          <YAxis domain={["auto", "auto"]} width={70} />
          <Tooltip labelFormatter={(ts) => formatDateTime(String(ts))} />
          <Legend />
          <Area
            name={`Интервал ${level} %`}
            dataKey={(point: SeriesPoint) => [point.lower, point.upper]}
            fill={palette.primary.main}
            fillOpacity={0.15}
            stroke="none"
            isAnimationActive={false}
          />
          <Line
            name="Прогноз"
            dataKey="predicted"
            stroke={palette.primary.main}
            strokeDasharray="4 4"
            dot={false}
            isAnimationActive={false}
          />
          <Line
            name="Измерение"
            dataKey="value"
            stroke={palette.error.main}
            dot={false}
            connectNulls={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </Paper>
  );
});
