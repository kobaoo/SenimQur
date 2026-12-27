import { classifyCondition, worstCondition } from "@/shared/lib/classifyCondition";

const base = { consecutiveOutside: 0, residual: 0, halfWidth: 2, value: 10, fixedCritical: 20 };

describe("classifyCondition", () => {
  test.each([
    ["все точки внутри интервала", {}, "normal"],
    ["1 точка вне интервала", { consecutiveOutside: 1, residual: 3 }, "serviceable"],
    ["k − 1 точек", { consecutiveOutside: 2, residual: 3 }, "serviceable"],
    ["ровно k точек", { consecutiveOutside: 3, residual: 3 }, "limited"],
    ["остаток чуть меньше двух полуширин", { consecutiveOutside: 3, residual: 3.99 }, "limited"],
    ["остаток ровно в две полуширины", { consecutiveOutside: 3, residual: 4 }, "emergency"],
    ["отрицательный остаток", { consecutiveOutside: 3, residual: -4 }, "emergency"],
    ["большой остаток, но точек меньше k", { consecutiveOutside: 2, residual: 9 }, "serviceable"],
    ["критический порог без выходов за интервал", { value: 20 }, "emergency"],
    ["чуть ниже критического порога", { value: 19.99 }, "normal"],
    ["своё k", { consecutiveOutside: 3, residual: 3, k: 5 }, "serviceable"],
  ])("%s", (_, changes, expected) => {
    expect(classifyCondition({ ...base, ...changes })).toBe(expected);
  });
});

describe("worstCondition", () => {
  test("берёт худшую категорию независимо от порядка", () => {
    expect(worstCondition(["serviceable", "emergency", "normal"])).toBe("emergency");
  });
  test("без датчиков состояние нормативное", () => {
    expect(worstCondition([])).toBe("normal");
  });
});
