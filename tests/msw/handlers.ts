import { delay, http, HttpResponse } from "msw";
import type { WarningAction, WarningChangeResult } from "@/shared/types";
import {
  admin,
  clinic,
  clinicWarning,
  crackSeries,
  engineer,
  makeReading,
  newWarning,
  PASSWORD,
  school,
  schoolDetails,
  viewer,
} from "./data";

// Успешные ответы по умолчанию. Ошибки и пустые списки тест задаёт сам через server.use(...).

const users = [admin, engineer, viewer];
let warnings = [newWarning, clinicWarning];

export function resetBackend() {
  warnings = [newWarning, clinicWarning];
}

export const apiError = (status: number, message: string) =>
  HttpResponse.json({ message }, { status });

export const handlers = [
  http.post("/api/auth/login", async ({ request }) => {
    const body = (await request.json()) as { email: string; password: string };
    const user = users.find((u) => u.email === body.email && body.password === PASSWORD);
    return user ? HttpResponse.json(user) : apiError(401, "Неверный email или пароль");
  }),
  http.post("/api/auth/logout", () => HttpResponse.json({ ok: true })),
  http.get("/api/auth/me", () => HttpResponse.json(engineer)),

  http.get("/api/buildings", ({ request }) => {
    const params = new URL(request.url).searchParams;
    const condition = params.get("condition");
    const q = (params.get("q") ?? "").toLowerCase();
    return HttpResponse.json(
      [school, clinic].filter(
        (b) => (!condition || b.condition === condition) && b.name.toLowerCase().includes(q),
      ),
    );
  }),
  http.post("/api/buildings", async ({ request }) => {
    const { building, equipment } = (await request.json()) as {
      building: object;
      equipment: { sensors: unknown[] };
    };
    return HttpResponse.json(
      {
        ...clinic,
        ...building,
        id: "b9",
        sensorCount: equipment.sensors.length,
      },
      { status: 201 },
    );
  }),
  http.get("/api/buildings/:id", ({ params }) =>
    params.id === "b1"
      ? HttpResponse.json(schoolDetails)
      : apiError(403, "Нет доступа к этому объекту"),
  ),
  http.get("/api/buildings/:id/sensors/:sensorId", () => HttpResponse.json(crackSeries)),

  http.get("/api/warnings", () => HttpResponse.json(warnings)),
  http.patch("/api/warnings/:id", async ({ params, request }) => {
    const { action } = (await request.json()) as { action: WarningAction };
    const warning = {
      ...warnings.find((w) => w.id === params.id)!,
      status: action === "close" ? ("closed" as const) : ("acknowledged" as const),
      acknowledgedBy: engineer.name,
    };
    warnings = warnings.map((w) => (w.id === warning.id ? warning : w));
    const condition = action === "close" ? "normal" : warning.suggestedCategory;
    const result: WarningChangeResult = {
      warning,
      buildingUpdate: {
        buildingId: warning.buildingId,
        condition,
        newWarningsCount: 0,
        sensorId: warning.sensorId,
        sensorCondition: condition,
      },
    };
    return HttpResponse.json(result);
  }),

  http.get("/api/readings", () =>
    HttpResponse.json([
      makeReading({ value: 20 }),
      makeReading({ ts: "2026-11-30T11:00:00.000Z", value: null, quality: "missing" }),
      makeReading({
        sensorId: "s2",
        serial: "SQ-0002",
        sensorType: "strain",
        buildingName: "Поликлиника",
      }),
    ]),
  ),

  http.get("/api/engineers", () =>
    HttpResponse.json([{ id: engineer.id, name: engineer.name }]),
  ),
  // Как в настоящем API: SQ-0001 занят, номера на 503 отвечают ошибкой.
  http.get("/api/availability", async ({ request }) => {
    const value = new URL(request.url).searchParams.get("value")!;
    await delay(50);
    if (value.endsWith("503")) return apiError(503, "Сервис проверки недоступен");
    return HttpResponse.json({ available: value !== "SQ-0001" });
  }),
  http.get("/api/users", () => HttpResponse.json(users)),
];
