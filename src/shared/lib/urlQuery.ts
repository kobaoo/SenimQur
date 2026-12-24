import { CONDITION_ORDER } from "@/shared/config/conditionCategories";
import type { ConditionCategory } from "@/shared/types";

// Адрес может отредактировать кто угодно, поэтому неизвестные значения заменяются
// значениями по умолчанию. Одни и те же функции используют страница и API.

export type BuildingSort = "name" | "condition" | "warnings";

export interface BuildingQuery {
  q: string;
  condition: ConditionCategory | "all";
  sort: BuildingSort;
}

export const DEFAULT_BUILDING_QUERY: BuildingQuery = { q: "", condition: "all", sort: "name" };

export function parseBuildingQuery(params: URLSearchParams): BuildingQuery {
  const condition = CONDITION_ORDER.find((c) => c === params.get("condition")) ?? "all";
  const sort = params.get("sort");
  return {
    q: params.get("q") ?? "",
    condition,
    sort: sort === "condition" || sort === "warnings" ? sort : "name",
  };
}

/** «?q=…&condition=…» без значений по умолчанию или пустая строка. */
export function toBuildingSearch({ q, condition, sort }: BuildingQuery): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (condition !== "all") params.set("condition", condition);
  if (sort !== "name") params.set("sort", sort);
  return params.size > 0 ? `?${params}` : "";
}

export const SERIES_DAYS = [1, 7, 30, 90];

export interface SeriesQuery {
  days: number;
  level: 90 | 95;
}

export function parseSeriesQuery(params: URLSearchParams): SeriesQuery {
  const days = Number(params.get("days"));
  return {
    days: SERIES_DAYS.includes(days) ? days : 7,
    level: params.get("level") === "90" ? 90 : 95,
  };
}
