import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import NextLink from "next/link";
import { SENSOR_TYPE_LABELS } from "@/shared/config/labels";
import type { SensorWithCondition } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";

export function SensorTable({ sensors }: { sensors: SensorWithCondition[] }) {
  return (
    <TableContainer component={Paper}>
      <Table size="small" aria-label="Датчики объекта">
        <TableHead>
          <TableRow>
            <TableCell>Серийный номер</TableCell>
            <TableCell>Тип</TableCell>
            <TableCell>Место установки</TableCell>
            <TableCell>Состояние</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sensors.map((sensor) => (
            <TableRow key={sensor.id}>
              <TableCell>
                <Link
                  component={NextLink}
                  href={`/buildings/${sensor.buildingId}/sensors/${sensor.id}`}
                >
                  {sensor.serial}
                </Link>
              </TableCell>
              <TableCell>{SENSOR_TYPE_LABELS[sensor.type]}</TableCell>
              <TableCell>{sensor.location}</TableCell>
              <TableCell>
                <ConditionBadge category={sensor.condition} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
