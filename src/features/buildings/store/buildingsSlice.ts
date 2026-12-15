import { createSlice } from "@reduxjs/toolkit";
import { toApiErrorInfo } from "@/core/api/client";
import { createAppAsyncThunk } from "@/core/store/createAppAsyncThunk";
import { warningStatusChanged } from "@/shared/events/domainEvents";
import type { BuildingDetails, BuildingSummary } from "@/shared/types";
import { buildingsService } from "../services/buildingsService";
import type { BuildingsState } from "../types";

export const fetchBuildings = createAppAsyncThunk<BuildingSummary[], void>(
  "buildings/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await buildingsService.getAll();
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
  // Список нужен сразу нескольким компонентам — запрос всё равно должен быть один.
  { condition: (_, { getState }) => getState().buildings.status !== "loading" },
);

export const fetchBuildingDetails = createAppAsyncThunk<BuildingDetails, string>(
  "buildings/fetchDetails",
  async (id, { rejectWithValue }) => {
    try {
      return await buildingsService.getById(id);
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
);

const initialState: BuildingsState = {
  items: [],
  status: "idle",
  error: null,
  details: { data: null, status: "idle", error: null, requestId: null },
};

const buildingsSlice = createSlice({
  name: "buildings",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBuildings.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchBuildings.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchBuildings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message ?? "Не удалось загрузить объекты";
      })

      .addCase(fetchBuildingDetails.pending, (state, action) => {
        // Сразу убираем прошлый объект, чтобы не показать чужие данные под новым адресом.
        state.details = {
          data: null,
          status: "loading",
          error: null,
          requestId: action.meta.requestId,
        };
      })
      .addCase(fetchBuildingDetails.fulfilled, (state, action) => {
        if (state.details.requestId !== action.meta.requestId) return;
        state.details.status = "succeeded";
        state.details.data = action.payload;
      })
      .addCase(fetchBuildingDetails.rejected, (state, action) => {
        if (state.details.requestId !== action.meta.requestId) return;
        state.details.status = "failed";
        state.details.error = action.payload?.message ?? "Не удалось загрузить объект";
      })

      // Связь с фичей warnings: слайс слушает общее событие и ничего не знает об отправителе.
      .addCase(warningStatusChanged, (state, { payload }) => {
        const { buildingId, condition, newWarningsCount, sensorId, sensorCondition } = payload;

        const item = state.items.find((building) => building.id === buildingId);
        if (item) Object.assign(item, { condition, newWarningsCount });

        const details = state.details.data;
        if (details?.id === buildingId) {
          Object.assign(details, { condition, newWarningsCount });
          const sensor = details.sensors.find((s) => s.id === sensorId);
          if (sensor) sensor.condition = sensorCondition;
        }
      });
  },
});

export const buildingsReducer = buildingsSlice.reducer;
