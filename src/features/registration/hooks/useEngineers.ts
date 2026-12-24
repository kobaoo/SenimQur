"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { fetchEngineers } from "../store/registrationSlice";

export function useEngineers() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((state) => state.registration.engineers);

  const reload = useCallback(() => dispatch(fetchEngineers()), [dispatch]);

  useEffect(() => {
    if (status === "idle") reload();
  }, [status, reload]);

  return { engineers: items, status, error, reload };
}
