import { ROLE_LABELS } from "@/shared/config/roles";
import type { User } from "@/shared/types";
import { DataTable, type Column } from "@/shared/ui/DataTable";

const COLUMNS: Column<User>[] = [
  { header: "Имя", render: ({ name }) => name },
  { header: "Email", render: ({ email }) => email },
  { header: "Роль", render: ({ role }) => ROLE_LABELS[role] },
  {
    header: "Доступные объекты",
    render: ({ role, buildingIds }) => (role === "admin" ? "Все" : buildingIds.length),
  },
];

export function UserTable({ users }: { users: User[] }) {
  return <DataTable label="Пользователи" columns={COLUMNS} rows={users} />;
}
