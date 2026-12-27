import {
  analyzeReadings,
  DEFAULT_ROW_COUNT,
  filterReadings,
  INITIAL_READING_FILTERS,
  normalizeRowCount,
  sortReadings,
  summarizeReadings,
  type ReadingSort,
} from "@/shared/lib/readingsAnalysis";
import { makeReading } from "../../msw/data";

const ts = (hour: number) => `2026-11-30T${String(hour).padStart(2, "0")}:00:00.000Z`;

describe("normalizeRowCount", () => {
  test.each([
    [null, DEFAULT_ROW_COUNT],
    ["", DEFAULT_ROW_COUNT],
    ["abc", DEFAULT_ROW_COUNT],
    ["5", 100],
    ["500.4", 500],
    ["999999", 20_000],
  ])("%s → %s", (raw, expected) => {
    expect(normalizeRowCount(raw)).toBe(expected);
  });
});

describe("analyzeReadings", () => {
  test.each([
    [8, false],
    [7.99, true],
    [12, false],
    [12.01, true],
  ])("значение %s при интервале [8; 12]: вне интервала — %s", (value, expected) => {
    expect(analyzeReadings([makeReading({ value })])[0].isOutside).toBe(expected);
  });

  test("пропуск не даёт остатка и не считается выходом", () => {
    const [row] = analyzeReadings([makeReading({ value: null, quality: "missing" })]);
    expect(row).toMatchObject({ residual: null, isOutside: false, movingAverage: null });
  });

  test("скользящее среднее считается по каждому датчику и пропускает null", () => {
    const rows = analyzeReadings([
      makeReading({ ts: ts(3), value: 9 }),
      makeReading({ sensorId: "s2", ts: ts(3), value: 100 }),
      makeReading({ ts: ts(2), value: null }),
      makeReading({ ts: ts(1), value: 11 }),
    ]);
    expect(rows.map((row) => row.movingAverage)).toEqual([10, 100, 11, 11]);
  });
});

describe("filterReadings", () => {
  const rows = analyzeReadings([
    makeReading({ value: 20 }),
    makeReading({ ts: ts(1), quality: "drift" }),
    makeReading({ sensorId: "s2", serial: "SQ-0002", sensorType: "strain", buildingName: "Дом" }),
  ]);
  test.each([
    ["без фильтров", {}, 3],
    ["по номеру без учёта регистра", { query: " sq-0002 " }, 1],
    ["по объекту", { query: "школа" }, 2],
    ["по качеству", { quality: "drift" as const }, 1],
    ["по типу", { sensorType: "strain" as const }, 1],
    ["только вне интервала", { outsideOnly: true }, 1],
    ["ничего не подходит", { query: "нет такого" }, 0],
  ])("%s", (_, filters, expected) => {
    expect(filterReadings(rows, { ...INITIAL_READING_FILTERS, ...filters })).toHaveLength(expected);
  });
});

describe("sortReadings", () => {
  const rows = analyzeReadings([
    makeReading({ serial: "B", ts: ts(2), value: 12, predicted: 12 }),
    makeReading({ serial: "D", ts: ts(4), value: null }),
    makeReading({ serial: "A", ts: ts(1), value: 11, predicted: 8 }),
    makeReading({ serial: "C", ts: ts(3), value: null }),
  ]);
  const order = (sort: ReadingSort) => sortReadings(rows, sort).map((row) => row.serial).join("");

  test.each([
    ["ts", "asc", "ABCD"],
    ["ts", "desc", "DCBA"],
    ["serial", "asc", "ABCD"],
    ["value", "asc", "ABDC"],
    ["residual", "asc", "BADC"],
  ] as const)("%s %s → %s", (key, direction, expected) => {
    expect(order({ key, direction })).toBe(expected);
  });

  test("исходный массив не меняется", () => {
    order({ key: "serial", direction: "asc" });
    expect(rows[0].serial).toBe("B");
  });
});

describe("summarizeReadings", () => {
  test("в расчёт идут только надёжные точки", () => {
    const rows = analyzeReadings([
      makeReading({ value: 10 }),
      makeReading({ value: 14 }),
      makeReading({ value: 50, quality: "drift" }),
      makeReading({ value: null, quality: "missing" }),
    ]);
    expect(summarizeReadings(rows)).toEqual({
      total: 4,
      outside: 1,
      coverage: 0.5,
      meanAbsResidual: 2,
    });
  });
  test("пустой список не приводит к делению на ноль", () => {
    expect(summarizeReadings([])).toEqual({
      total: 0,
      outside: 0,
      coverage: 0,
      meanAbsResidual: 0,
    });
  });
});
