import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import type { WarningAction, WarningListItem } from "@/shared/types";
import { WarningRow } from "./WarningRow";

interface WarningTableProps {
  warnings: WarningListItem[];
  updatingIds: string[];
  onAction: (id: string, action: WarningAction) => void;
}

export function WarningTable({ warnings, updatingIds, onAction }: WarningTableProps) {
  if (warnings.length === 0) {
    return <Typography color="text.secondary">Предупреждений нет</Typography>;
  }

  return (
    <TableContainer component={Paper}>
      <Table aria-label="Предупреждения">
        <TableHead>
          <TableRow>
            <TableCell>Начало отклонения</TableCell>
            <TableCell>Объект и датчик</TableCell>
            <TableCell>Остаток</TableCell>
            <TableCell align="right">Точек подряд</TableCell>
            <TableCell>Предлагаемая категория</TableCell>
            <TableCell>Статус</TableCell>
            <TableCell>Действие</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {warnings.map((warning) => (
            <WarningRow
              key={warning.id}
              warning={warning}
              isUpdating={updatingIds.includes(warning.id)}
              onAction={onAction}
            />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
