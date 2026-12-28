import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

export interface Column<Row> {
  header: string;
  align?: "left" | "right";
  render: (row: Row) => ReactNode;
}

interface DataTableProps<Row> {
  /** Название таблицы для скринридера. */
  label: string;
  columns: Column<Row>[];
  rows: Row[];
  emptyText?: string;
  size?: "small" | "medium";
}

export function DataTable<Row extends { id: string }>({
  label,
  columns,
  rows,
  emptyText = "Нет данных",
  size = "medium",
}: DataTableProps<Row>) {
  if (rows.length === 0) return <Typography color="textSecondary">{emptyText}</Typography>;

  return (
    <TableContainer component={Paper}>
      <Table aria-label={label} size={size}>
        <TableHead>
          <TableRow>
            {columns.map(({ header, align }) => (
              <TableCell key={header} align={align}>
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id} hover>
              {columns.map(({ header, align, render }) => (
                <TableCell key={header} align={align}>
                  {render(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
