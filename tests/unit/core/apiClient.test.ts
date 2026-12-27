import { http, HttpResponse } from "msw";
import { apiRequest, toApiErrorInfo } from "@/core/api/client";
import { server } from "../../msw/server";

const errorOf = (request: Promise<unknown>) => request.then(() => null, toApiErrorInfo);

test("успешный ответ возвращается как данные", async () => {
  expect(await apiRequest("/api/auth/me")).toMatchObject({ role: "engineer" });
});

test("тело отправляется как JSON", async () => {
  let received: unknown;
  let type: string | null = null;
  server.use(
    http.patch("/api/echo", async ({ request }) => {
      type = request.headers.get("content-type");
      received = await request.json();
      return HttpResponse.json({});
    }),
  );
  await apiRequest("/api/echo", { method: "PATCH", body: { action: "close" } });
  expect(type).toBe("application/json");
  expect(received).toEqual({ action: "close" });
});

test("статус и текст ошибки берутся из ответа", async () => {
  server.use(
    http.get("/api/echo", () => HttpResponse.json({ message: "Занято" }, { status: 409 })),
  );
  expect(await errorOf(apiRequest("/api/echo"))).toEqual({ status: 409, message: "Занято" });
});

test("ошибка не в формате JSON", async () => {
  server.use(http.get("/api/echo", () => new HttpResponse("<h1>502</h1>", { status: 502 })));
  expect(await errorOf(apiRequest("/api/echo"))).toEqual({
    status: 502,
    message: "Неизвестная ошибка сервера",
  });
});

test("обрыв сети — статус 0", async () => {
  server.use(http.get("/api/echo", () => HttpResponse.error()));
  expect(await errorOf(apiRequest("/api/echo"))).toMatchObject({ status: 0 });
});

test("посторонняя ошибка не показывает внутренний текст", () => {
  expect(toApiErrorInfo(new TypeError("x is undefined"))).toEqual({
    status: 0,
    message: "Непредвиденная ошибка",
  });
});
