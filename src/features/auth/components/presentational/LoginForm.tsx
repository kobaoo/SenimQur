import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import type { SubmitEvent } from "react";
import type { Credentials } from "../../types";

interface LoginFormProps {
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (credentials: Credentials) => void;
}

export function LoginForm({ isSubmitting, error, onSubmit }: LoginFormProps) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSubmit({ email: String(data.get("email")), password: String(data.get("password")) });
  }

  return (
    <Paper sx={{ p: 4, width: "100%", maxWidth: 400 }}>
      <Stack component="form" spacing={2} onSubmit={handleSubmit}>
        <Typography variant="h5" component="h1">
          Вход в SenimQur
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Мониторинг технического состояния зданий
        </Typography>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField name="email" type="email" label="Email" autoComplete="username" required />
        <TextField
          name="password"
          type="password"
          label="Пароль"
          autoComplete="current-password"
          required
        />
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          {isSubmitting ? "Входим…" : "Войти"}
        </Button>
      </Stack>
    </Paper>
  );
}
