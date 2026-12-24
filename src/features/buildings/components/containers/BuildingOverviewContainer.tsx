"use client";

import { useAppSelector } from "@/core/store/hooks";
import { selectBuildingDetails } from "../../store/selectors";
import { BuildingDetailsCard } from "../presentational/BuildingDetailsCard";

export function BuildingOverviewContainer() {
  const building = useAppSelector(selectBuildingDetails).data;
  return building && <BuildingDetailsCard building={building} />;
}
