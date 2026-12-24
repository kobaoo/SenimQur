import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { CONDITION_CATEGORIES, CONDITION_ORDER } from "@/shared/config/conditionCategories";
import type { BuildingQuery, BuildingSort } from "@/shared/lib/urlQuery";

interface BuildingFiltersBarProps {
  searchText: string;
  condition: BuildingQuery["condition"];
  sort: BuildingSort;
  onSearchChange: (text: string) => void;
  onConditionChange: (condition: BuildingQuery["condition"]) => void;
  onSortChange: (sort: BuildingSort) => void;
}

export function BuildingFiltersBar({
  searchText,
  condition,
  sort,
  onSearchChange,
  onConditionChange,
  onSortChange,
}: BuildingFiltersBarProps) {
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
      <TextField
        id="building-search"
        size="small"
        label="Поиск по названию или адресу"
        value={searchText}
        onChange={(event) => onSearchChange(event.target.value)}
        sx={{ flexGrow: 1 }}
      />
      <TextField
        id="building-condition"
        select
        size="small"
        label="Категория"
        value={condition}
        onChange={(event) => onConditionChange(event.target.value as BuildingQuery["condition"])}
        sx={{ minWidth: 260 }}
      >
        <MenuItem value="all">Все категории</MenuItem>
        {CONDITION_ORDER.map((category) => (
          <MenuItem key={category} value={category}>
            {CONDITION_CATEGORIES[category].label}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        id="building-sort"
        select
        size="small"
        label="Сортировка"
        value={sort}
        onChange={(event) => onSortChange(event.target.value as BuildingSort)}
        sx={{ minWidth: 220 }}
      >
        <MenuItem value="name">По названию</MenuItem>
        <MenuItem value="condition">Сначала худшие</MenuItem>
        <MenuItem value="warnings">По предупреждениям</MenuItem>
      </TextField>
    </Stack>
  );
}
