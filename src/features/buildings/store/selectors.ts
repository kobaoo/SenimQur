import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "@/core/store/store";
import type { ConditionCategory } from "@/shared/types";

export const selectBuildings = (state: RootState) => state.buildings.items;
export const selectBuildingSearch = (state: RootState) => state.buildings.search;
export const selectBuildingDetails = (state: RootState) => state.buildings.details;

/** Сколько объектов в каждой категории. createSelector пересчитывает это только при смене списка. */
export const selectConditionCounts = createSelector([selectBuildings], (buildings) => {
  const counts: Record<ConditionCategory, number> = {
    normal: 0,
    serviceable: 0,
    limited: 0,
    emergency: 0,
  };
  for (const building of buildings) counts[building.condition]++;
  return counts;
});
