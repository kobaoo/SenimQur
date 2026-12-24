import { createAction } from "@reduxjs/toolkit";
import type { BuildingConditionUpdate, BuildingSummary } from "@/shared/types";

// Событие лежит в shared, а не в фиче: отправитель (warnings) и подписчик (buildings)
// знают только о событии и не импортируют друг друга.
export const warningStatusChanged = createAction<BuildingConditionUpdate>(
  "domain/warningStatusChanged",
);

export const buildingRegistered = createAction<BuildingSummary>("domain/buildingRegistered");
