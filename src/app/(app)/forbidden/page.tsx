import Alert from "@mui/material/Alert";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Нет доступа" };

export default function ForbiddenPage() {
  return <Alert severity="warning">403. Недостаточно прав для просмотра раздела</Alert>;
}
