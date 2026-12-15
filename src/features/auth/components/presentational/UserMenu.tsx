import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { ROLE_LABELS } from "@/shared/config/roles";
import type { User } from "@/shared/types";

interface UserMenuProps {
  user: User;
  onLogout: () => void;
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  return (
    <>
      <Typography variant="body2">
        {user.name} · {ROLE_LABELS[user.role]}
      </Typography>
      <Button color="inherit" onClick={onLogout}>
        Выйти
      </Button>
    </>
  );
}
