import type { RegistrationValues } from "@/shared/schemas/registration";

export type FormStep = keyof RegistrationValues;

/** Ключ шага совпадает с ключом в схеме, поэтому шаг проверяется вызовом trigger(key). */
export const STEPS: { key: FormStep | "review"; label: string }[] = [
  { key: "building", label: "Объект" },
  { key: "equipment", label: "Шлюзы и датчики" },
  { key: "model", label: "Модель прогноза" },
  { key: "rules", label: "Правила предупреждений" },
  { key: "review", label: "Проверка" },
];
