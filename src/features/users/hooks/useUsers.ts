"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { fetchUsers } from "../store/usersSlice";

export function useUsers() {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((state) => state.users);

  const reload = useCallback(() => dispatch(fetchUsers()), [dispatch]);

  useEffect(() => {
    if (status === "idle") reload();
  }, [status, reload]);

  return { users: items, status, error, reload };
}
