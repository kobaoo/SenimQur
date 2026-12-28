import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { SENSOR_TYPE_LABELS, WARNING_STATUS_LABELS } from "@/shared/config/labels";
import { formatDateTime, formatResidual } from "@/shared/lib/format";
import type { WarningAction, WarningListItem } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";
import { DataTable, type Column } from "@/shared/ui/DataTable";

interface WarningTableProps {
  warnings: WarningListItem[];
  updatingIds: string[];
  onAction: (id: string, action: WarningAction) => void;
}

export function WarningTable({ warnings, updatingIds, onAction }: WarningTableProps) {
  const columns: Column<WarningListItem>[] = [
    { header: "Начало отклонения", render: ({ createdAt }) => formatDateTime(createdAt) },
    {
      header: "Объект и датчик",
      render: ({ buildingName, sensorType, sensorSerial }) => (
        <>
          {buildingName}
          <Typography variant="body2" color="textSecondary">
            {SENSOR_TYPE_LABELS[sensorType]}, {sensorSerial}
          </Typography>
        </>
      ),
    },
    { header: "Остаток", render: ({ residual, unit }) => formatResidual(residual, unit) },
    {
      header: "Точек подряд",
      align: "right",
      render: ({ consecutiveOutside }) => consecutiveOutside,
    },
    {
      header: "Предлагаемая категория",
      render: ({ suggestedCategory }) => <ConditionBadge category={suggestedCategory} />,
    },
    {
      header: "Статус",
      render: ({ status, acknowledgedBy }) => (
        <>
          {WARNING_STATUS_LABELS[status]}
          {acknowledgedBy && (
            <Typography variant="body2" color="textSecondary">
              {acknowledgedBy}
            </Typography>
          )}
        </>
      ),
    },
    {
      header: "Действие",
      render: ({ id, status }) => {
        if (status === "closed") return null;
        const isNew = status === "new";
        return (
          <Button
            size="small"
            variant={isNew ? "contained" : "outlined"}
            disabled={updatingIds.includes(id)}
            onClick={() => onAction(id, isNew ? "acknowledge" : "close")}
          >
            {isNew ? "Подтвердить" : "Закрыть"}
          </Button>
        );
      },
    },
  ];

  return (
    <DataTable
      label="Предупреждения"
      columns={columns}
      rows={warnings}
      emptyText="Предупреждений нет"
    />
  );
}
