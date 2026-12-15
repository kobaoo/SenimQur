import { combineReducers, configureStore, type UnknownAction } from "@reduxjs/toolkit";
import { authReducer, login, logout } from "@/features/auth";
import { buildingsReducer } from "@/features/buildings";
import { warningsReducer } from "@/features/warnings";

const appReducer = combineReducers({
  auth: authReducer,
  buildings: buildingsReducer,
  warnings: warningsReducer,
});

export type RootState = ReturnType<typeof appReducer>;

function rootReducer(state: RootState | undefined, action: UnknownAction): RootState {
  // Смена пользователя очищает весь store: наблюдатель не должен увидеть
  // объекты, загруженные до него администратором в этой же вкладке.
  const userChanged = login.fulfilled.match(action) || logout.fulfilled.match(action);
  return appReducer(userChanged ? undefined : state, action);
}

// Фабрика, а не глобальный store: на сервере один модуль обслуживает всех
// пользователей, и общий экземпляр смешал бы их данные.
export function makeStore() {
  return configureStore({ reducer: rootReducer });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
