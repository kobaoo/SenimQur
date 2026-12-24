"use client";

import { useAppSelector } from "@/core/store/hooks";
import { selectBuildingDetails } from "../../store/selectors";
import { SensorTable } from "../presentational/SensorTable";

export function BuildingSensorsContainer() {
  const building = useAppSelector(selectBuildingDetails).data;
  return building && <SensorTable sensors={building.sensors} />;
}
