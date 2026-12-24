import { createSlice } from "@reduxjs/toolkit";
import { toApiErrorInfo } from "@/core/api/client";
import { createAppAsyncThunk } from "@/core/store/createAppAsyncThunk";
import { buildingRegistered } from "@/shared/events/domainEvents";
import type { IdentifierField, RegistrationValues } from "@/shared/schemas/registration";
import type { BuildingSummary, EngineerOption } from "@/shared/types";
import { registrationService } from "../services/registrationService";
import type { RegistrationState } from "../types";

interface CheckArgs {
  field: IdentifierField;
  value: string;
}

export const checkKey = ({ field, value }: CheckArgs) => `${field}:${value}`;

export const fetchEngineers = createAppAsyncThunk<EngineerOption[], void>(
  "registration/fetchEngineers",
  async (_, { rejectWithValue }) => {
    try {
      return await registrationService.getEngineers();
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
  { condition: (_, { getState }) => getState().registration.engineers.status !== "loading" },
);

export const checkIdentifier = createAppAsyncThunk<{ available: boolean }, CheckArgs>(
  "registration/checkIdentifier",
  async ({ field, value }, { signal, rejectWithValue }) => {
    try {
      return await registrationService.checkIdentifier(field, value, signal);
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
  {
    // Уже проверенное значение не запрашивается снова, например при возврате на шаг.
    condition: (args, { getState }) => {
      const status = getState().registration.checks[checkKey(args)]?.status;
      return status !== "available" && status !== "taken";
    },
  },
);

export const registerBuilding = createAppAsyncThunk<BuildingSummary, RegistrationValues>(
  "registration/register",
  async (values, { dispatch, rejectWithValue }) => {
    try {
      const building = await registrationService.register(values);
      dispatch(buildingRegistered(building));
      return building;
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
);

const initialState: RegistrationState = {
  engineers: { items: [], status: "idle", error: null },
  checks: {},
};

const registrationSlice = createSlice({
  name: "registration",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEngineers.pending, (state) => {
        state.engineers.status = "loading";
        state.engineers.error = null;
      })
      .addCase(fetchEngineers.fulfilled, (state, action) => {
        state.engineers.status = "succeeded";
        state.engineers.items = action.payload;
      })
      .addCase(fetchEngineers.rejected, (state, action) => {
        state.engineers.status = "failed";
        state.engineers.error = action.payload?.message ?? "Не удалось загрузить инженеров";
      })

      .addCase(checkIdentifier.pending, (state, { meta }) => {
        state.checks[checkKey(meta.arg)] = { status: "checking", requestId: meta.requestId };
      })
      .addCase(checkIdentifier.fulfilled, (state, { meta, payload }) => {
        state.checks[checkKey(meta.arg)] = {
          status: payload.available ? "available" : "taken",
          requestId: meta.requestId,
        };
      })
      .addCase(checkIdentifier.rejected, (state, { meta }) => {
        const key = checkKey(meta.arg);
        if (state.checks[key]?.requestId !== meta.requestId) return;
        if (meta.aborted) delete state.checks[key];
        else state.checks[key].status = "error";
      })

      // Прошлые ответы «свободен» больше не верны: номера заняты этим или чужим объектом.
      .addCase(registerBuilding.fulfilled, (state) => {
        state.checks = {};
      })
      .addCase(registerBuilding.rejected, (state) => {
        state.checks = {};
      });
  },
});

export const registrationReducer = registrationSlice.reducer;
