"use client";

import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/core/store/hooks";
import { fetchMe, login, logout } from "../store/authSlice";
import type { Credentials } from "../types";

export function useAuth() {
  const dispatch = useAppDispatch();
  const { user, status, error } = useAppSelector((state) => state.auth);

  return {
    user,
    status,
    error,
    login: useCallback((credentials: Credentials) => dispatch(login(credentials)), [dispatch]),
    logout: useCallback(() => dispatch(logout()), [dispatch]),
    checkSession: useCallback(() => dispatch(fetchMe()), [dispatch]),
  };
}
