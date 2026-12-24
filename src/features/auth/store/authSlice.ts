import { createSlice, isRejectedWithValue } from "@reduxjs/toolkit";
import { toApiErrorInfo, type ApiErrorInfo } from "@/core/api/client";
import { createAppAsyncThunk } from "@/core/store/createAppAsyncThunk";
import type { User } from "@/shared/types";
import { authService } from "../services/authService";
import type { AuthState, Credentials } from "../types";

export const login = createAppAsyncThunk<User, Credentials>(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.login(credentials);
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
);

export const fetchMe = createAppAsyncThunk<User, void>(
  "auth/fetchMe",
  async (_, { rejectWithValue }) => {
    try {
      return await authService.getMe();
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
  // Проверка сессии уже идёт — второй такой же запрос не нужен.
  { condition: (_, { getState }) => getState().auth.status !== "loading" },
);

export const logout = createAppAsyncThunk<void, void>(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
);

const initialState: AuthState = { user: null, status: "idle", error: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "authenticated";
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "anonymous";
        state.error = action.payload?.message ?? "Не удалось войти";
      })
      .addCase(fetchMe.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "authenticated";
      })
      .addCase(fetchMe.rejected, (state, action) => {
        // 401 — обычная ситуация «не вошёл», а не сбой: показываем форму входа без ошибки.
        if (action.payload?.status === 401) {
          state.status = "anonymous";
        } else {
          state.status = "failed";
          state.error = action.payload?.message ?? "Не удалось проверить сессию";
        }
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.status = "anonymous";
      })
      // Сессия истекла: 401 от любого запроса любой фичи возвращает пользователя на вход.
      .addMatcher(isRejectedWithValue, (state, action) => {
        if ((action.payload as ApiErrorInfo).status !== 401) return;
        state.user = null;
        state.status = "anonymous";
      });
  },
});

export const authReducer = authSlice.reducer;
