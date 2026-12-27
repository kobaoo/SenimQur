import "@testing-library/jest-dom";
import { resetNavigation } from "./helpers/navigation";
import { resetBackend } from "./msw/handlers";
import { server } from "./msw/server";

jest.mock("next/navigation", () => jest.requireActual("./helpers/navigation"));

// Запрос без обработчика — ошибка теста: так видно, что компонент ушёл не туда.
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  server.resetHandlers();
  resetBackend();
  resetNavigation();
  if (typeof window !== "undefined") {
    localStorage.clear();
    sessionStorage.clear();
  }
});

afterAll(() => server.close());

if (typeof window !== "undefined") {
  // jsdom не считает размеры, поэтому ResizeObserver в нём нет, а recharts и react-window его ждут.
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
