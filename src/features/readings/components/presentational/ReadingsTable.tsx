import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import TableSortLabel from "@mui/material/TableSortLabel";
import Typography from "@mui/material/Typography";
import { memo } from "react";
import type { AnalyzedReading, ReadingSort, ReadingSortKey } from "@/shared/lib/readingsAnalysis";
import { GRID_COLUMNS, TABLE_HEIGHT } from "./columns";
import { ReadingRow } from "./ReadingRow";

interface ReadingsTableProps {
  rows: AnalyzedReading[];
  sort: ReadingSort;
  selectedSensorId: string | null;
  onSort: (key: ReadingSortKey) => void;
  onSelect: (sensorId: string) => void;
}

const COLUMNS: { label: string; sortKey?: ReadingSortKey }[] = [
  { label: "Время", sortKey: "ts" },
  { label: "Объект" },
  { label: "Датчик", sortKey: "serial" },
  { label: "Значение", sortKey: "value" },
  { label: "Прогноз [интервал]" },
  { label: "Остаток", sortKey: "residual" },
  { label: "Среднее 24 ч" },
  { label: "Качество" },
];

export const ReadingsTable = memo(function ReadingsTable({
  rows,
  sort,
  selectedSensorId,
  onSort,
  onSelect,
}: ReadingsTableProps) {
  return (
    <Paper variant="outlined" role="table" aria-label="Журнал показаний" aria-rowcount={rows.length}>
      <Box
        role="row"
        sx={{
          display: "grid",
          gridTemplateColumns: GRID_COLUMNS,
          px: 1,
          py: 1.5,
          borderBottom: 1,
          borderColor: "divider",
          fontWeight: 600,
        }}
      >
        {COLUMNS.map(({ label, sortKey }) => {
          const isActive = sortKey === sort.key;
          return (
            <div
              key={label}
              role="columnheader"
              aria-sort={isActive ? (sort.direction === "asc" ? "ascending" : "descending") : undefined}
            >
              {sortKey ? (
                <TableSortLabel
                  active={isActive}
                  direction={isActive ? sort.direction : "asc"}
                  onClick={() => onSort(sortKey)}
                >
                  {label}
                </TableSortLabel>
              ) : (
                label
              )}
            </div>
          );
        })}
      </Box>

      {rows.length === 0 ? (
        <Typography color="text.secondary" sx={{ p: 2 }}>
          Под фильтры не подходит ни одно показание
        </Typography>
      ) : (
        <Box role="rowgroup" sx={{ height: TABLE_HEIGHT, overflow: "auto" }}>
          {rows.map((row) => (
            <ReadingRow
              key={row.id}
              row={row}
              isSelected={row.sensorId === selectedSensorId}
              onSelect={onSelect}
            />
          ))}
        </Box>
      )}
    </Paper>
  );
});
