import { CONDITION_ORDER } from "@/shared/config/conditionCategories";
import type { ConditionCategory } from "@/shared/types";

export const DEFAULT_K = 3;

interface ClassifyInput {
  /** Сколько последних точек подряд вышло за интервал предсказания. */
  consecutiveOutside: number;
  residual: number;
  /** Половина ширины интервала предсказания. */
  halfWidth: number;
  value: number;
  fixedCritical: number;
  k?: number;
}

/**
 * Иллюстративное правило «остаток → категория состояния».
 * Сопоставление с нормативом — задача диссертации, а не этого кода.
 */
export function classifyCondition({
  consecutiveOutside,
  residual,
  halfWidth,
  value,
  fixedCritical,
  k = DEFAULT_K,
}: ClassifyInput): ConditionCategory {
  // Критический порог — предохранитель: он срабатывает независимо от прогноза.
  if (value >= fixedCritical) return "emergency";
  if (consecutiveOutside === 0) return "normal";
  // Меньше k точек подряд может быть просто шумом, поэтому это ещё не «ограниченно».
  if (consecutiveOutside < k) return "serviceable";
  return Math.abs(residual) >= 2 * halfWidth ? "emergency" : "limited";
}

/** Состояние объекта определяется худшим из его датчиков. */
export function worstCondition(categories: ConditionCategory[]): ConditionCategory {
  const worstIndex = Math.max(0, ...categories.map((c) => CONDITION_ORDER.indexOf(c)));
  return CONDITION_ORDER[worstIndex];
}
