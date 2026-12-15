import { createAsyncThunk } from "@reduxjs/toolkit";
import type { ApiErrorInfo } from "@/core/api/client";
import type { AppDispatch, RootState } from "./store";

/** createAsyncThunk с типами приложения, чтобы не повторять их в каждой фиче. */
export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: ApiErrorInfo;
}>();
