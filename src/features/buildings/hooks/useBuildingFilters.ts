"use client";

import { useState } from "react";
import { useDebounce } from "@/shared/hooks/useDebounce";
import type { BuildingSummary } from "@/shared/types";
import type { BuildingFilters } from "../types";

/** Фильтрация уже загруженного списка. В A3 источником фильтров станет URL. */
export function useBuildingFilters(buildings: BuildingSummary[]) {
  const [filters, setFilters] = useState<BuildingFilters>({ query: "", condition: "all" });
  // Поле ввода обновляется сразу, а список — после паузы.
  const query = useDebounce(filters.query).trim().toLowerCase();

  const filtered = buildings.filter(
    (building) =>
      (filters.condition === "all" || building.condition === filters.condition) &&
      `${building.name} ${building.address}`.toLowerCase().includes(query),
  );

  return { filters, setFilters, filtered };
}
