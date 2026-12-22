import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { memo } from "react";
import type { ReadingsSummary } from "@/shared/lib/readingsAnalysis";

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h6" component="p">
        {value}
      </Typography>
    </div>
  );
}

export const ReadingsSummaryBar = memo(function ReadingsSummaryBar({
  summary,
}: {
  summary: ReadingsSummary;
}) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" spacing={4} useFlexGap sx={{ flexWrap: "wrap" }}>
        <Metric label="Строк после фильтров" value={summary.total.toLocaleString("ru-RU")} />
        <Metric label="Вне интервала" value={summary.outside.toLocaleString("ru-RU")} />
        <Metric label="Покрытие интервала" value={`${(summary.coverage * 100).toFixed(1)} %`} />
        <Metric label="Средний |остаток|" value={summary.meanAbsResidual.toFixed(3)} />
      </Stack>
    </Paper>
  );
});
