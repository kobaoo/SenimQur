import { act, renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/core/store/store";
import { useAvailabilityCheck } from "@/features/registration/hooks/useAvailabilityCheck";
import { server } from "../../msw/server";

function setup(initialValue: string) {
  const store = makeStore();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  return renderHook(({ value }) => useAvailabilityCheck("serial", value), {
    wrapper,
    initialProps: { value: initialValue },
  });
}

/** Записывает, какие номера дошли до сервера. */
function recordRequests() {
  const values: string[] = [];
  server.events.on("request:start", ({ request }) => {
    values.push(new URL(request.url).searchParams.get("value")!);
  });
  return values;
}
afterEach(() => server.events.removeAllListeners());

test("неверный формат не отправляется на сервер", async () => {
  const requests = recordRequests();
  const { result } = setup("SQ-1");
  await act(() => new Promise((resolve) => setTimeout(resolve, 500)));
  expect(result.current.status).toBe("idle");
  expect(requests).toEqual([]);
});

test.each([
  ["SQ-9001", "available"],
  ["SQ-0001", "taken"],
  ["SQ-1503", "error"],
])("%s → %s", async (value, expected) => {
  const { result } = setup(value);
  expect(result.current.status).toBe("checking");
  await waitFor(() => expect(result.current.status).toBe(expected));
});

test("быстрый ввод даёт один запрос", async () => {
  const requests = recordRequests();
  const { result, rerender } = setup("");
  for (const value of ["SQ-9001", "SQ-90012", "SQ-900123"]) rerender({ value });
  await waitFor(() => expect(result.current.status).toBe("available"));
  expect(requests).toEqual(["SQ-900123"]);
});

test("опоздавший ответ для старого номера не влияет на новый", async () => {
  let releaseOld = () => {};
  const oldAnswer = new Promise<void>((resolve) => (releaseOld = resolve));
  server.use(
    http.get("/api/availability", async ({ request }) => {
      const isOld = new URL(request.url).searchParams.get("value") === "SQ-0001";
      if (isOld) await oldAnswer;
      return HttpResponse.json({ available: !isOld });
    }),
  );
  const requests = recordRequests();
  const { result, rerender } = setup("SQ-0001");
  await waitFor(() => expect(requests).toContain("SQ-0001"));

  rerender({ value: "SQ-9002" });
  await waitFor(() => expect(result.current.status).toBe("available"));
  await act(async () => releaseOld());
  expect(result.current.status).toBe("available");
});

test("после ошибки проверку можно повторить", async () => {
  server.use(http.get("/api/availability", () => HttpResponse.error(), { once: true }));
  const { result } = setup("SQ-9003");
  await waitFor(() => expect(result.current.status).toBe("error"));
  act(() => result.current.retry());
  await waitFor(() => expect(result.current.status).toBe("available"));
});
