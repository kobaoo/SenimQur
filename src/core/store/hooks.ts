"use client";

import { useDispatch, useSelector } from "react-redux";
// Только типы: настоящий импорт создал бы цикл store → feature → hooks → store.
import type { AppDispatch, RootState } from "./store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
