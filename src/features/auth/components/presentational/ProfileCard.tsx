import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { ROLE_LABELS } from "@/shared/config/roles";
import type { User } from "@/shared/types";

export function ProfileCard({ user }: { user: User }) {
  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" component="h2">
        {user.name}
      </Typography>
      <Typography>{user.email}</Typography>
      <Typography color="textSecondary">{ROLE_LABELS[user.role]}</Typography>
    </Paper>
  );
}
