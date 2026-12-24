import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { UserListContainer } from "@/features/users";

export const metadata: Metadata = { title: "Пользователи" };

export default function UsersPage() {
  return (
    <>
      <Typography variant="h4" component="h1">
        Пользователи
      </Typography>
      <UserListContainer />
    </>
  );
}
