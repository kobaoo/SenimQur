import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { ThemeModeSelect } from "@/core/theme/ThemeModeSelect";
import { ProfileContainer } from "@/features/auth";

export const metadata: Metadata = { title: "Настройки" };

export default function SettingsPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Настройки
      </Typography>
      <ProfileContainer />
      <Paper sx={{ p: 3 }}>
        <ThemeModeSelect />
      </Paper>
    </Stack>
  );
}
