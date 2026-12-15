import { createSlice } from "@reduxjs/toolkit";
import { toApiErrorInfo } from "@/core/api/client";
import { createAppAsyncThunk } from "@/core/store/createAppAsyncThunk";
import { warningStatusChanged } from "@/shared/events/domainEvents";
import type { WarningAction, WarningListItem } from "@/shared/types";
import { warningsService } from "../services/warningsService";
import type { WarningsState } from "../types";

export const fetchWarnings = createAppAsyncThunk<WarningListItem[], void>(
  "warnings/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await warningsService.getAll();
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
  { condition: (_, { getState }) => getState().warnings.status !== "loading" },
);

export const changeWarningStatus = createAppAsyncThunk<
  WarningListItem,
  { id: string; action: WarningAction }
>("warnings/changeStatus", async ({ id, action }, { dispatch, rejectWithValue }) => {
  try {
    const { warning, buildingUpdate } = await warningsService.changeStatus(id, action);
    // Сообщаем остальным фичам о событии. Кто на него подписан, здесь неизвестно.
    dispatch(warningStatusChanged(buildingUpdate));
    return warning;
  } catch (error) {
    return rejectWithValue(toApiErrorInfo(error));
  }
});

const initialState: WarningsState = {
  items: [],
  status: "idle",
  error: null,
  updatingIds: [],
  actionError: null,
};

const warningsSlice = createSlice({
  name: "warnings",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWarnings.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchWarnings.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchWarnings.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message ?? "Не удалось загрузить предупреждения";
      })

      .addCase(changeWarningStatus.pending, (state, action) => {
        state.updatingIds.push(action.meta.arg.id);
        state.actionError = null;
      })
      // Статус меняется после ответа сервера, а не заранее: при ошибке нечего откатывать.
      .addCase(changeWarningStatus.fulfilled, (state, action) => {
        state.updatingIds = state.updatingIds.filter((id) => id !== action.meta.arg.id);
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        );
      })
      .addCase(changeWarningStatus.rejected, (state, action) => {
        state.updatingIds = state.updatingIds.filter((id) => id !== action.meta.arg.id);
        state.actionError = action.payload?.message ?? "Не удалось изменить предупреждение";
      });
  },
});

export const warningsReducer = warningsSlice.reducer;
