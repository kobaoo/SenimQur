import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import type { BuildingSummary } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";

export function BuildingTable({ buildings }: { buildings: BuildingSummary[] }) {
  if (buildings.length === 0) {
    return <Typography color="text.secondary">Объекты не найдены</Typography>;
  }

  return (
    <TableContainer component={Paper}>
      <Table aria-label="Список объектов">
        <TableHead>
          <TableRow>
            <TableCell>Объект</TableCell>
            <TableCell>Адрес</TableCell>
            <TableCell>Состояние</TableCell>
            <TableCell align="right">Датчики</TableCell>
            <TableCell align="right">Новые предупреждения</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {buildings.map((building) => (
            <TableRow key={building.id} hover>
              <TableCell>
                <Link component={NextLink} href={`/buildings/${building.id}`}>
                  {building.name}
                </Link>
              </TableCell>
              <TableCell>{building.address}</TableCell>
              <TableCell>
                <ConditionBadge category={building.condition} />
              </TableCell>
              <TableCell align="right">{building.sensorCount}</TableCell>
              <TableCell align="right">{building.newWarningsCount}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
