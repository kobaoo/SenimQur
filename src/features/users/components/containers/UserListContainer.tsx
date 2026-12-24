"use client";

import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useUsers } from "../../hooks/useUsers";
import { UserTable } from "../presentational/UserTable";

export function UserListContainer() {
  const { users, status, error, reload } = useUsers();

  return (
    <AsyncContent status={status} error={error} onRetry={reload}>
      <UserTable users={users} />
    </AsyncContent>
  );
}
