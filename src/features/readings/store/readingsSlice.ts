import { createSlice } from "@reduxjs/toolkit";
import { toApiErrorInfo } from "@/core/api/client";
import { createAppAsyncThunk } from "@/core/store/createAppAsyncThunk";
import type { ReadingLogRow } from "@/shared/types";
import { readingsService } from "../services/readingsService";
import type { ReadingsState } from "../types";

export const fetchReadings = createAppAsyncThunk<ReadingLogRow[], number>(
  "readings/fetchLog",
  async (rows, { rejectWithValue }) => {
    try {
      return await readingsService.getLog(rows);
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
  { condition: (_, { getState }) => getState().readings.status !== "loading" },
);

const initialState: ReadingsState = { items: [], rows: null, status: "idle", error: null };

const readingsSlice = createSlice({
  name: "readings",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReadings.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.rows = action.meta.arg;
      })
      .addCase(fetchReadings.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchReadings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message ?? "Не удалось загрузить журнал показаний";
      });
  },
});

export const readingsReducer = readingsSlice.reducer;
