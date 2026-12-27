import { canOpenPage } from "@/shared/config/roles";
import { formatDateTime, formatResidual } from "@/shared/lib/format";
import { getSafeReturnPath } from "@/shared/lib/returnPath";
import {
  DEFAULT_BUILDING_QUERY,
  parseBuildingQuery,
  parseSeriesQuery,
  toBuildingSearch,
} from "@/shared/lib/urlQuery";

describe("фильтры в адресе", () => {
  test("неизвестные значения заменяются значениями по умолчанию", () => {
    const params = new URLSearchParams("condition=broken&sort=hack");
    expect(parseBuildingQuery(params)).toEqual(DEFAULT_BUILDING_QUERY);
  });

  test("разбор и сборка адреса взаимно обратны", () => {
    const query = { q: "школа", condition: "limited", sort: "warnings" } as const;
    expect(parseBuildingQuery(new URLSearchParams(toBuildingSearch(query)))).toEqual(query);
    expect(parseBuildingQuery(new URLSearchParams("sort=condition")).sort).toBe("condition");
  });

  test("значения по умолчанию не попадают в адрес", () => {
    expect(toBuildingSearch(DEFAULT_BUILDING_QUERY)).toBe("");
  });

  test.each([
    ["days=30&level=90", { days: 30, level: 90 }],
    ["days=31&level=50", { days: 7, level: 95 }],
    ["", { days: 7, level: 95 }],
  ])("ряд датчика: «%s»", (search, expected) => {
    expect(parseSeriesQuery(new URLSearchParams(search))).toEqual(expected);
  });
});

describe("getSafeReturnPath", () => {
  test.each([
    ["/buildings?q=1", "/buildings?q=1"],
    [null, "/dashboard"],
    ["https://evil.test", "/dashboard"],
    ["//evil.test", "/dashboard"],
    ["/\\evil.test", "/dashboard"],
  ])("%s → %s", (next, expected) => {
    expect(getSafeReturnPath(next)).toBe(expected);
  });
});

describe("canOpenPage", () => {
  test.each([
    ["viewer", "/dashboard", true],
    ["viewer", "/buildings/b1", true],
    ["viewer", "/buildings/new", false],
    ["viewer", "/buildings/b1/warnings", false],
    ["viewer", "/readings", false],
    ["engineer", "/warnings", true],
    ["engineer", "/admin/users", false],
    ["admin", "/admin/users", true],
    // Похожий адрес не должен попасть под правило для /admin.
    ["viewer", "/administration", true],
  ] as const)("%s открывает %s: %s", (role, path, expected) => {
    expect(canOpenPage(role, path)).toBe(expected);
  });
});

describe("форматирование", () => {
  test("время показано по Алматы (UTC+5)", () => {
    expect(formatDateTime("2026-11-30T22:30:00.000Z")).toMatch(/01\.12\.2026.*03:30/);
  });
  test.each([
    [1.234, "+1.23 мм"],
    [-1.236, "-1.24 мм"],
    [0, "0.00 мм"],
  ])("остаток %s → %s", (value, expected) => {
    expect(formatResidual(value, "мм")).toBe(expected);
  });
});
