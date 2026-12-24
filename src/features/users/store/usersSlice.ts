import { createSlice } from "@reduxjs/toolkit";
import { toApiErrorInfo } from "@/core/api/client";
import { createAppAsyncThunk } from "@/core/store/createAppAsyncThunk";
import type { User } from "@/shared/types";
import { usersService } from "../services/usersService";
import type { UsersState } from "../types";

export const fetchUsers = createAppAsyncThunk<User[], void>(
  "users/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await usersService.getAll();
    } catch (error) {
      return rejectWithValue(toApiErrorInfo(error));
    }
  },
  { condition: (_, { getState }) => getState().users.status !== "loading" },
);

const initialState: UsersState = { items: [], status: "idle", error: null };

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.message ?? "Не удалось загрузить пользователей";
      });
  },
});

export const usersReducer = usersSlice.reducer;
