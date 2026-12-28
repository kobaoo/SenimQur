import { classifyCondition } from "@/shared/lib/classifyCondition";
import { fitModel, predictInterval, type FittedModel } from "@/shared/lib/standInForecast";
import type { ConditionCategory, Reading, Sensor } from "@/shared/types";
import { TRAIN_HOURS } from "./generator";

interface SensorEvaluation {
  condition: ConditionCategory;
  residual: number;
  consecutiveOutside: number;
  /** Время первой точки, с которой началась серия выходов за интервал. */
  since: string;
}

// Сбои и восстановленные значения не участвуют в оценке: иначе дефект данных
// выглядел бы как повреждение конструкции.
export function isReliable(reading: Reading): reading is Reading & { value: number } {
  return reading.quality === "ok" && reading.value !== null;
}

/** Модель учится на первых 30 днях, до повреждения. */
export function fitSensorModel(readings: Reading[]): FittedModel {
  return fitModel(readings.slice(0, TRAIN_HOURS).filter(isReliable));
}

/** Сравнивает измерения с прогнозом и определяет текущее состояние по датчику. */
export function evaluateSensor(sensor: Sensor, readings: Reading[]): SensorEvaluation {
  const model = fitSensorModel(readings);
  const reliable = readings.filter(isReliable);
  const last = reliable[reliable.length - 1];

  // Идём от последней точки назад, пока измерения остаются за пределами интервала.
  let consecutiveOutside = 0;
  let since = last.ts;
  for (let i = reliable.length - 1; i >= 0; i--) {
    const { lower, upper } = predictInterval(model, reliable[i].temperature);
    if (reliable[i].value >= lower && reliable[i].value <= upper) break;
    consecutiveOutside++;
    since = reliable[i].ts;
  }

  const { predicted, upper } = predictInterval(model, last.temperature);
  const residual = last.value - predicted;
  const condition = classifyCondition({
    consecutiveOutside,
    residual,
    halfWidth: upper - predicted,
    value: last.value,
    fixedCritical: sensor.fixedCritical,
  });

  return { condition, residual: Number(residual.toFixed(4)), consecutiveOutside, since };
}
