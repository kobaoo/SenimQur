import { useSyncExternalStore } from "react";

// Замена next/navigation: адрес хранится в переменной, router меняет его и сообщает подписчикам.

let url = new URL("http://localhost/");
const listeners = new Set<() => void>();

function navigate(href: string) {
  url = new URL(href, url);
  listeners.forEach((listener) => listener());
}

export const router = {
  push: jest.fn(navigate),
  replace: jest.fn(navigate),
};

export function setUrl(href: string) {
  url = new URL(href, "http://localhost/");
}

export const currentUrl = () => url.pathname + url.search;

export function resetNavigation() {
  setUrl("/");
  router.push.mockClear();
  router.replace.mockClear();
}

function useUrl() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => url,
  );
}

export const useRouter = () => router;
export const usePathname = () => useUrl().pathname;
export const useSearchParams = () => useUrl().searchParams;
