import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { QUALITY_LABELS, SENSOR_TYPE_LABELS } from "@/shared/config/labels";
import type { ReadingFilters } from "@/shared/lib/readingsAnalysis";

interface ReadingsFiltersProps {
  filters: ReadingFilters;
  onChange: (filters: ReadingFilters) => void;
}

export function ReadingsFilters({ filters, onChange }: ReadingsFiltersProps) {
  return (
    <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ alignItems: { md: "center" } }}>
      <TextField
        id="readings-search"
        size="small"
        label="Поиск по серийному номеру или объекту"
        value={filters.query}
        onChange={(event) => onChange({ ...filters, query: event.target.value })}
        sx={{ flexGrow: 1 }}
      />
      <TextField
        id="readings-type"
        select
        size="small"
        label="Тип датчика"
        value={filters.sensorType}
        onChange={(event) =>
          onChange({ ...filters, sensorType: event.target.value as ReadingFilters["sensorType"] })
        }
        sx={{ minWidth: 220 }}
      >
        <MenuItem value="all">Все типы</MenuItem>
        {Object.entries(SENSOR_TYPE_LABELS).map(([type, label]) => (
          <MenuItem key={type} value={type}>
            {label}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        id="readings-quality"
        select
        size="small"
        label="Качество"
        value={filters.quality}
        onChange={(event) =>
          onChange({ ...filters, quality: event.target.value as ReadingFilters["quality"] })
        }
        sx={{ minWidth: 170 }}
      >
        <MenuItem value="all">Любое</MenuItem>
        {Object.entries(QUALITY_LABELS).map(([quality, label]) => (
          <MenuItem key={quality} value={quality}>
            {label}
          </MenuItem>
        ))}
      </TextField>
      <FormControlLabel
        label="Только вне интервала"
        control={
          <Checkbox
            checked={filters.outsideOnly}
            onChange={(event) => onChange({ ...filters, outsideOnly: event.target.checked })}
          />
        }
      />
    </Stack>
  );
}
