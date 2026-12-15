"use client";

import { useEffect, useState } from "react";

/** Возвращает значение, которое обновляется только после паузы во вводе. */
export function useDebounce<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    // Новый символ до истечения паузы отменяет предыдущий таймер.
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
