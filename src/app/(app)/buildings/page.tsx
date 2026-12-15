import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Metadata } from "next";
import { BuildingListContainer } from "@/features/buildings";

export const metadata: Metadata = { title: "Объекты" };

export default function BuildingsPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Объекты
      </Typography>
      <BuildingListContainer />
    </Stack>
  );
}
