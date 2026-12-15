"use client";

import { useCallback, useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/**
 * Строковое значение в localStorage.
 * useSyncExternalStore, а не useState: на сервере localStorage нет, и хук сам
 * отдаёт там начальное значение, поэтому ошибки гидратации не возникает.
 */
export function useLocalStorage<T extends string>(key: string, initialValue: T) {
  const value = useSyncExternalStore(
    subscribe,
    () => (localStorage.getItem(key) as T | null) ?? initialValue,
    () => initialValue,
  );

  const setValue = useCallback(
    (next: T) => {
      localStorage.setItem(key, next);
      // Браузер шлёт "storage" только другим вкладкам, для своей отправляем сами.
      window.dispatchEvent(new StorageEvent("storage", { key }));
    },
    [key],
  );

  return [value, setValue] as const;
}
