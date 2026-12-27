import { fitModel, predictInterval } from "@/shared/lib/standInForecast";

describe("прогноз-заглушка", () => {
  test("регрессия находит точную прямую", () => {
    const points = [0, 5, 10, 20].map((temperature) => ({
      temperature,
      value: 100 + 2 * temperature,
    }));
    const model = fitModel(points);
    expect(model.intercept).toBeCloseTo(100);
    expect(model.slope).toBeCloseTo(2);
    expect(model.sigma).toBeCloseTo(0);
  });

  test("σ отражает разброс вокруг прямой", () => {
    const points = [
      { temperature: 0, value: 1 },
      { temperature: 0, value: -1 },
      { temperature: 1, value: 1 },
      { temperature: 1, value: -1 },
    ];
    expect(fitModel(points).sigma).toBeCloseTo(Math.sqrt(2));
  });

  test.each([
    [0.9, 1.645],
    [0.95, 1.96],
  ] as const)("уровень %s даёт полуширину %s·σ", (level, z) => {
    const interval = predictInterval({ intercept: 10, slope: 1, sigma: 2 }, 5, level);
    expect(interval.predicted).toBe(15);
    expect(interval.upper - interval.predicted).toBeCloseTo(z * 2);
    expect(interval.predicted - interval.lower).toBeCloseTo(z * 2);
  });
});
