import { createSlice } from "@reduxjs/toolkit";
import { toApiErrorInfo } from "@/core/api/client";
import { createAppAsyncThunk } from "@/core/store/createAppAsyncThunk";
import type { SeriesQuery } from "@/shared/lib/urlQuery";
import type { SensorSeries } from "@/shared/types";
import { sensorsService } from "../services/sensorsService";
import type { SensorsState } from "../types";

interface FetchSeriesArgs {
  buildingId: string;
  sensorId: string;
  query: SeriesQuery;
}

export const fetchSensorSeries = createAppAsyncThunk<SensorSeries, FetchSeriesArgs>(
  "sensors/fetchSeries",
  async ({ buildingId, sensorId, query }, { signal, rejectWithValue }) => {
    try {
      return await sensorsService.getSeries(buildingId, sensorId, query, signal);
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
);

const initialState: SensorsState = { series: null, status: "idle", error: null, requestId: null };

const sensorsSlice = createSlice({
  name: "sensors",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSensorSeries.pending, (_, action) => ({
        series: null,
        status: "loading",
        error: null,
        requestId: action.meta.requestId,
      }))
      .addCase(fetchSensorSeries.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = "succeeded";
        state.series = action.payload;
      })
      .addCase(fetchSensorSeries.rejected, (state, action) => {
        if (action.meta.aborted || state.requestId !== action.meta.requestId) return;
        state.status = "failed";
        state.error = action.payload?.message ?? "Не удалось загрузить показания датчика";
      });
  },
});

export const sensorsReducer = sensorsSlice.reducer;
