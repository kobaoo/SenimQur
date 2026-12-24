"use client";

import { startTransition, useEffect, useState } from "react";

/**
 * Поле поиска, значение которого хранится в адресе.
 * draft — текст, который ещё не попал в адрес; null — показываем значение из адреса.
 */
export function useSearchDraft(value: string, onCommit: (text: string) => void, delayMs = 400) {
  const [draft, setDraft] = useState<string | null>(null);

  useEffect(() => {
    if (draft === null) return;
    const timer = setTimeout(() => {
      // Адрес и черновик меняются вместе, иначе поле на миг показало бы старый текст.
      startTransition(() => {
        onCommit(draft);
        setDraft(null);
      });
    }, delayMs);
    return () => clearTimeout(timer);
  }, [draft, onCommit, delayMs]);

  return [draft ?? value, setDraft] as const;
}
