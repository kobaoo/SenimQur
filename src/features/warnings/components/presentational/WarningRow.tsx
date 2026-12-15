import Button from "@mui/material/Button";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { SENSOR_TYPE_LABELS, WARNING_STATUS_LABELS } from "@/shared/config/labels";
import { formatDateTime, formatResidual } from "@/shared/lib/format";
import type { WarningAction, WarningListItem } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";

interface WarningRowProps {
  warning: WarningListItem;
  isUpdating: boolean;
  onAction: (id: string, action: WarningAction) => void;
}

export function WarningRow({ warning, isUpdating, onAction }: WarningRowProps) {
  return (
    <TableRow>
      <TableCell>{formatDateTime(warning.createdAt)}</TableCell>
      <TableCell>
        {warning.buildingName}
        <Typography variant="body2" color="text.secondary">
          {SENSOR_TYPE_LABELS[warning.sensorType]}, {warning.sensorSerial}
        </Typography>
      </TableCell>
      <TableCell>{formatResidual(warning.residual, warning.unit)}</TableCell>
      <TableCell align="right">{warning.consecutiveOutside}</TableCell>
      <TableCell>
        <ConditionBadge category={warning.suggestedCategory} />
      </TableCell>
      <TableCell>
        {WARNING_STATUS_LABELS[warning.status]}
        {warning.acknowledgedBy && (
          <Typography variant="body2" color="text.secondary">
            {warning.acknowledgedBy}
          </Typography>
        )}
      </TableCell>
      <TableCell>
        {warning.status === "new" && (
          <Button
            size="small"
            variant="contained"
            disabled={isUpdating}
            onClick={() => onAction(warning.id, "acknowledge")}
          >
            Подтвердить
          </Button>
        )}
        {warning.status === "acknowledged" && (
          <Button
            size="small"
            variant="outlined"
            disabled={isUpdating}
            onClick={() => onAction(warning.id, "close")}
          >
            Закрыть
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
}
