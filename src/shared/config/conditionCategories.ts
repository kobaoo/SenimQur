import type { ConditionCategory } from "@/shared/types";

// Порядок важен: от лучшего состояния к худшему, по нему ищется наихудшая категория.
export const CONDITION_ORDER: ConditionCategory[] = [
  "normal",
  "serviceable",
  "limited",
  "emergency",
];

interface CategoryView {
  label: string;
  color: string;
}

// Названия взяты по ГОСТ 31937-2011. Если шкала изменится (приказ №263),
// правка нужна только в этом файле.
export const CONDITION_CATEGORIES: Record<ConditionCategory, CategoryView> = {
  normal: { label: "Нормативное", color: "var(--color-condition-normal)" },
  serviceable: { label: "Работоспособное", color: "var(--color-condition-serviceable)" },
  limited: { label: "Ограниченно работоспособное", color: "var(--color-condition-limited)" },
  emergency: { label: "Аварийное", color: "var(--color-condition-emergency)" },
};
