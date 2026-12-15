import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { CONDITION_CATEGORIES, CONDITION_ORDER } from "@/shared/config/conditionCategories";
import type { BuildingFilters } from "../../types";

interface BuildingFiltersBarProps {
  filters: BuildingFilters;
  onChange: (filters: BuildingFilters) => void;
}

export function BuildingFiltersBar({ filters, onChange }: BuildingFiltersBarProps) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
      <TextField
        id="building-search"
        size="small"
        label="Поиск по названию или адресу"
        value={filters.query}
        onChange={(event) => onChange({ ...filters, query: event.target.value })}
        sx={{ flexGrow: 1 }}
      />
      <TextField
        id="building-condition"
        select
        size="small"
        label="Категория"
        value={filters.condition}
        onChange={(event) =>
          onChange({ ...filters, condition: event.target.value as BuildingFilters["condition"] })
        }
        sx={{ minWidth: 260 }}
      >
        <MenuItem value="all">Все категории</MenuItem>
        {CONDITION_ORDER.map((category) => (
          <MenuItem key={category} value={category}>
            {CONDITION_CATEGORIES[category].label}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
}
