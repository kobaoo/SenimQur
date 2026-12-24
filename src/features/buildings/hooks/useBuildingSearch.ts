"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { useQueryParams } from "@/shared/hooks/useQueryParams";
import { parseBuildingQuery } from "@/shared/lib/urlQuery";
import { searchBuildings } from "../store/buildingsSlice";
import { selectBuildingSearch } from "../store/selectors";

/** Адрес → запрос → store. Фильтры нигде, кроме адреса, не хранятся. */
export function useBuildingSearch() {
  const dispatch = useAppDispatch();
  const { params, setParam } = useQueryParams();
  const query = useMemo(() => parseBuildingQuery(params), [params]);
  const { items, status, error } = useAppSelector(selectBuildingSearch);

  const reload = useCallback(() => dispatch(searchBuildings(query)), [dispatch, query]);

  useEffect(() => {
    const request = reload();
    return () => request.abort();
  }, [reload]);

  return { buildings: items, status, error, query, setParam, reload };
}
