"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./store";

export function StoreProvider({ children }: { children: ReactNode }) {
  // useState с функцией создаёт store один раз, а не при каждом рендере.
  const [store] = useState(makeStore);
  return <Provider store={store}>{children}</Provider>;
}
