"use client";

import Stack from "@mui/material/Stack";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useBuildingFilters } from "../../hooks/useBuildingFilters";
import { useBuildings } from "../../hooks/useBuildings";
import { BuildingFiltersBar } from "../presentational/BuildingFiltersBar";
import { BuildingTable } from "../presentational/BuildingTable";

export function BuildingListContainer() {
  const { buildings, status, error, reload } = useBuildings();
  const { filters, setFilters, filtered } = useBuildingFilters(buildings);

  return (
    <Stack spacing={2}>
      <BuildingFiltersBar filters={filters} onChange={setFilters} />
      <AsyncContent status={status} error={error} onRetry={reload} skeletonRows={8}>
        <BuildingTable buildings={filtered} />
      </AsyncContent>
    </Stack>
  );
}
