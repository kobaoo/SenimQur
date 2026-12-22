import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlineOutlined";
import Box from "@mui/material/Box";
import { memo, type CSSProperties } from "react";
import { QUALITY_LABELS, SENSOR_TYPE_LABELS } from "@/shared/config/labels";
import { formatDateTime } from "@/shared/lib/format";
import type { AnalyzedReading } from "@/shared/lib/readingsAnalysis";
import { GRID_COLUMNS, ROW_HEIGHT } from "./columns";

interface ReadingRowProps {
  row: AnalyzedReading;
  isSelected: boolean;
  onSelect: (sensorId: string) => void;
  style?: CSSProperties;
}

function formatNumber(value: number | null, digits = 3): string {
  return value === null ? "—" : value.toFixed(digits);
}

export const ReadingRow = memo(function ReadingRow({
  row,
  isSelected,
  onSelect,
  style,
}: ReadingRowProps) {
  return (
    <Box
      role="row"
      aria-selected={isSelected}
      tabIndex={0}
      onClick={() => onSelect(row.sensorId)}
      onKeyDown={(event) => {
        if (event.key === "Enter") onSelect(row.sensorId);
      }}
      style={style}
      sx={{
        display: "grid",
        gridTemplateColumns: GRID_COLUMNS,
        alignItems: "center",
        height: ROW_HEIGHT,
        px: 1,
        borderBottom: 1,
        borderColor: "divider",
        cursor: "pointer",
        bgcolor: isSelected ? "action.selected" : undefined,
        "&:hover": { bgcolor: "action.hover" },
        "& > div": { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", pr: 1 },
      }}
    >
      <div role="cell">{formatDateTime(row.ts)}</div>
      <div role="cell" title={row.buildingName}>
        {row.buildingName}
      </div>
      <div role="cell" title={SENSOR_TYPE_LABELS[row.sensorType]}>
        {row.serial}
      </div>
      <div role="cell">
        {formatNumber(row.value)} {row.unit}
      </div>
      <div role="cell">
        {formatNumber(row.predicted)} [{formatNumber(row.lower)}; {formatNumber(row.upper)}]
      </div>
      <Box role="cell" sx={{ color: row.isOutside ? "error.main" : undefined }}>
        {row.isOutside && (
          <ErrorOutlineIcon
            titleAccess="Вне интервала"
            fontSize="inherit"
            sx={{ verticalAlign: "middle", mr: 0.5 }}
          />
        )}
        {formatNumber(row.residual)}
      </Box>
      <div role="cell">{formatNumber(row.movingAverage)}</div>
      <div role="cell">{QUALITY_LABELS[row.quality]}</div>
    </Box>
  );
});
