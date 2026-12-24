import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { SERIES_DAYS } from "@/shared/lib/urlQuery";

interface SeriesFiltersProps {
  days: number;
  level: number;
  onDaysChange: (days: number) => void;
  onLevelChange: (level: number) => void;
}

export function SeriesFilters({ days, level, onDaysChange, onLevelChange }: SeriesFiltersProps) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
      <TextField
        id="series-days"
        select
        size="small"
        label="Период, дней"
        value={days}
        onChange={(event) => onDaysChange(Number(event.target.value))}
        sx={{ minWidth: 160 }}
      >
        {SERIES_DAYS.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        id="series-level"
        select
        size="small"
        label="Интервал предсказания"
        value={level}
        onChange={(event) => onLevelChange(Number(event.target.value))}
        sx={{ minWidth: 220 }}
      >
        <MenuItem value={90}>90 %</MenuItem>
        <MenuItem value={95}>95 %</MenuItem>
      </TextField>
    </Stack>
  );
}
