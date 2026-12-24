import type { Building, ExogenousInput, QualityFlag, SensorType, Warning } from "@/shared/types";

export const SENSOR_TYPE_LABELS: Record<SensorType, string> = {
  accelerometer: "Акселерометр",
  strain: "Тензодатчик",
  inclinometer: "Инклинометр",
  crack: "Трещиномер",
  temperature_humidity: "Температура и влажность",
};

export const EXOGENOUS_INPUT_LABELS: Record<ExogenousInput, string> = {
  temperature: "Температура",
  humidity: "Влажность",
  load: "Нагрузка",
};

export const STRUCTURE_LABELS: Record<Building["structureType"], string> = {
  frame: "Каркасное",
  panel: "Панельное",
  brick: "Кирпичное",
  monolithic: "Монолитное",
};

export const WARNING_STATUS_LABELS: Record<Warning["status"], string> = {
  new: "Новое",
  acknowledged: "Подтверждено",
  closed: "Закрыто",
};

export const QUALITY_LABELS: Record<QualityFlag, string> = {
  ok: "Норма",
  missing: "Пропуск",
  reconstructed: "Восстановлено",
  drift: "Дрейф",
};
