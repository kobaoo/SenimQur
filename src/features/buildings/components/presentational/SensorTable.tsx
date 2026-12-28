import Link from "@mui/material/Link";
import NextLink from "next/link";
import { SENSOR_TYPE_LABELS } from "@/shared/config/labels";
import type { SensorWithCondition } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";
import { DataTable, type Column } from "@/shared/ui/DataTable";

const COLUMNS: Column<SensorWithCondition>[] = [
  {
    header: "Серийный номер",
    render: ({ id, buildingId, serial }) => (
      <Link component={NextLink} href={`/buildings/${buildingId}/sensors/${id}`}>
        {serial}
      </Link>
    ),
  },
  { header: "Тип", render: ({ type }) => SENSOR_TYPE_LABELS[type] },
  { header: "Место установки", render: ({ location }) => location },
  { header: "Состояние", render: ({ condition }) => <ConditionBadge category={condition} /> },
];

export function SensorTable({ sensors }: { sensors: SensorWithCondition[] }) {
  return <DataTable label="Датчики объекта" columns={COLUMNS} rows={sensors} size="small" />;
}
