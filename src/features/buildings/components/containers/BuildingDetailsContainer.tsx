"use client";

import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useBuildingDetails } from "../../hooks/useBuildingDetails";
import { BuildingDetailsCard } from "../presentational/BuildingDetailsCard";
import { SensorTable } from "../presentational/SensorTable";

export function BuildingDetailsContainer({ buildingId }: { buildingId: string }) {
  const { building, status, error, reload } = useBuildingDetails(buildingId);

  return (
    <AsyncContent status={status} error={error} onRetry={reload} skeletonRows={6}>
      {building && (
        <Stack spacing={3}>
          <BuildingDetailsCard building={building} />
          <Typography variant="h5" component="h2">
            Датчики
          </Typography>
          <SensorTable sensors={building.sensors} />
        </Stack>
      )}
    </AsyncContent>
  );
}
