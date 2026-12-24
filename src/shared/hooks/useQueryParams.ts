"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

/** Чтение и изменение параметров адреса. push добавляет шаг в историю, replace — нет. */
export function useQueryParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const setParam = useCallback(
    (name: string, value: string, mode: "push" | "replace" = "push") => {
      const next = new URLSearchParams(params);
      if (value) next.set(name, value);
      else next.delete(name);
      router[mode](next.size > 0 ? `${pathname}?${next}` : pathname, { scroll: false });
    },
    [router, pathname, params],
  );

  return { params, setParam };
}
