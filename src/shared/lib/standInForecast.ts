// ЗАГЛУШКА ВМЕСТО НЕЙРОСЕТИ: линейная регрессия измерения на температуру.
// Интервал предсказания = прогноз ± z·σ, где σ — разброс остатков на обучающем окне.

export interface FittedModel {
  intercept: number;
  slope: number;
  sigma: number;
}

export interface Interval {
  predicted: number;
  lower: number;
  upper: number;
}

const Z = { 0.9: 1.645, 0.95: 1.96 } as const;

export type IntervalLevel = keyof typeof Z;

/** Метод наименьших квадратов для одной переменной (температуры). */
export function fitModel(points: { temperature: number; value: number }[]): FittedModel {
  const n = points.length;
  const meanT = points.reduce((sum, p) => sum + p.temperature, 0) / n;
  const meanV = points.reduce((sum, p) => sum + p.value, 0) / n;

  let covariance = 0;
  let variance = 0;
  for (const p of points) {
    covariance += (p.temperature - meanT) * (p.value - meanV);
    variance += (p.temperature - meanT) ** 2;
  }
  const slope = covariance / variance;
  const intercept = meanV - slope * meanT;

  const squaredErrors = points.reduce(
    (sum, p) => sum + (p.value - (intercept + slope * p.temperature)) ** 2,
    0,
  );
  return { intercept, slope, sigma: Math.sqrt(squaredErrors / (n - 2)) };
}

export function predictInterval(
  model: FittedModel,
  temperature: number,
  level: IntervalLevel = 0.95,
): Interval {
  const predicted = model.intercept + model.slope * temperature;
  const halfWidth = Z[level] * model.sigma;
  return { predicted, lower: predicted - halfWidth, upper: predicted + halfWidth };
}
