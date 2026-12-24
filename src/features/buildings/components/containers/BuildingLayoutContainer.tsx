"use client";

import Stack from "@mui/material/Stack";
import type { ReactNode } from "react";
import { useAppSelector } from "@/core/store/hooks";
import { toBuildingSearch } from "@/shared/lib/urlQuery";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useBuildingDetails } from "../../hooks/useBuildingDetails";
import { selectBuildingSearch } from "../../store/selectors";
import { BuildingHeader } from "../presentational/BuildingHeader";

interface BuildingLayoutContainerProps {
  buildingId: string;
  children: ReactNode;
}

/** Загружает объект один раз для всех вкладок; вкладки читают его из store. */
export function BuildingLayoutContainer({ buildingId, children }: BuildingLayoutContainerProps) {
  const { building, status, error, reload } = useBuildingDetails(buildingId);
  const { query } = useAppSelector(selectBuildingSearch);

  return (
    <AsyncContent status={status} error={error} onRetry={reload} skeletonRows={6}>
      {building && (
        <Stack spacing={3}>
          <BuildingHeader building={building} listHref={`/buildings${toBuildingSearch(query)}`} />
          {children}
        </Stack>
      )}
    </AsyncContent>
  );
}
