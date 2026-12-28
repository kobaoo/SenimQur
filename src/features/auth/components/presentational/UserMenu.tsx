import Button from "@mui/material/Button";
import NextLink from "next/link";
import { ROLE_LABELS } from "@/shared/config/roles";
import type { User } from "@/shared/types";

interface UserMenuProps {
  user: User;
  onLogout: () => void;
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  return (
    <>
      <Button component={NextLink} href="/settings" color="inherit" title="Настройки">
        {user.name} · {ROLE_LABELS[user.role]}
      </Button>
      <Button color="inherit" onClick={onLogout}>
        Выйти
      </Button>
    </>
  );
}
