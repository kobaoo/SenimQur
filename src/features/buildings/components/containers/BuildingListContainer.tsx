"use client";

import Stack from "@mui/material/Stack";
import { useCallback } from "react";
import { useSearchDraft } from "@/shared/hooks/useSearchDraft";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useBuildingSearch } from "../../hooks/useBuildingSearch";
import { BuildingFiltersBar } from "../presentational/BuildingFiltersBar";
import { BuildingTable } from "../presentational/BuildingTable";

export function BuildingListContainer() {
  const { buildings, status, error, query, setParam, reload } = useBuildingSearch();
  // replace: иначе каждая пауза при вводе становилась бы отдельным шагом кнопки «Назад».
  const commitSearch = useCallback((text: string) => setParam("q", text, "replace"), [setParam]);
  const [searchText, setSearchText] = useSearchDraft(query.q, commitSearch);

  return (
    <Stack spacing={2}>
      <BuildingFiltersBar
        searchText={searchText}
        condition={query.condition}
        sort={query.sort}
        onSearchChange={setSearchText}
        onConditionChange={(condition) =>
          setParam("condition", condition === "all" ? "" : condition)
        }
        onSortChange={(sort) => setParam("sort", sort === "name" ? "" : sort)}
      />
      <AsyncContent status={status} error={error} onRetry={reload} skeletonRows={8}>
        <BuildingTable buildings={buildings} />
      </AsyncContent>
    </Stack>
  );
}
