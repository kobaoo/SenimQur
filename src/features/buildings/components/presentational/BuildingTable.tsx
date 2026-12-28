import Link from "@mui/material/Link";
import NextLink from "next/link";
import type { BuildingSummary } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";
import { DataTable, type Column } from "@/shared/ui/DataTable";

const COLUMNS: Column<BuildingSummary>[] = [
  {
    header: "Объект",
    render: ({ id, name }) => (
      <Link component={NextLink} href={`/buildings/${id}`}>
        {name}
      </Link>
    ),
  },
  { header: "Адрес", render: ({ address }) => address },
  { header: "Состояние", render: ({ condition }) => <ConditionBadge category={condition} /> },
  { header: "Датчики", align: "right", render: ({ sensorCount }) => sensorCount },
  {
    header: "Новые предупреждения",
    align: "right",
    render: ({ newWarningsCount }) => newWarningsCount,
  },
];

export function BuildingTable({ buildings }: { buildings: BuildingSummary[] }) {
  return (
    <DataTable
      label="Список объектов"
      columns={COLUMNS}
      rows={buildings}
      emptyText="Объекты не найдены"
    />
  );
}
