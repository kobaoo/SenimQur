// Доменные типы, общие для всех фич и мок-бэкенда.

export type Role = "admin" | "engineer" | "viewer";

export type ConditionCategory = "normal" | "serviceable" | "limited" | "emergency";

export type SensorType =
  | "accelerometer"
  | "strain"
  | "inclinometer"
  | "crack"
  | "temperature_humidity";

export type QualityFlag = "ok" | "missing" | "reconstructed" | "drift";

export type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  buildingIds: string[];
}

export interface Building {
  id: string;
  name: string;
  address: string;
  structureType: "frame" | "panel" | "brick" | "monolithic";
  storeys: number;
  yearBuilt: number;
  seismicZone: number;
  condition: ConditionCategory;
  engineerId: string;
  reconstructionYear?: number;
  /** Настройки прогноза; есть у объектов, подключённых через мастер. */
  monitoring?: MonitoringConfig;
}

export type ModelFamily = "MLP" | "CNN" | "LSTM" | "Transformer" | "GNN" | "PINN";

export type ExogenousInput = "temperature" | "humidity" | "load";

export interface MonitoringConfig {
  family: ModelFamily;
  horizonHours: number;
  level: 90 | 95;
  inputs: ExogenousInput[];
  /** Сколько точек подряд вне интервала означает устойчивое отклонение. */
  k: number;
}

export interface EdgeNode {
  id: string;
  buildingId: string;
  status: "online" | "offline";
  /** null — шлюз зарегистрирован, но ещё не выходил на связь. */
  lastSeen: string | null;
  location?: string;
}

export interface Sensor {
  id: string;
  buildingId: string;
  gatewayId: string;
  serial: string;
  type: SensorType;
  location: string;
  unit: string;
  sampleRateSec: number;
  fixedWarn: number;
  fixedCritical: number;
}

export interface Reading {
  sensorId: string;
  ts: string;
  // null, а не 0: пропуск нельзя спутать с настоящим нулевым измерением.
  value: number | null;
  temperature: number;
  quality: QualityFlag;
}

export interface Warning {
  id: string;
  buildingId: string;
  sensorId: string;
  createdAt: string;
  residual: number;
  consecutiveOutside: number;
  suggestedCategory: ConditionCategory;
  status: "new" | "acknowledged" | "closed";
  acknowledgedBy?: string;
}

// Ниже — формы ответов API: сущность + поля, которые сервер подставил из связанных таблиц.

export interface BuildingSummary extends Building {
  newWarningsCount: number;
  sensorCount: number;
}

export interface SensorWithCondition extends Sensor {
  condition: ConditionCategory;
}

export interface BuildingDetails extends BuildingSummary {
  engineerName: string;
  gateways: EdgeNode[];
  sensors: SensorWithCondition[];
}

export interface WarningListItem extends Warning {
  buildingName: string;
  sensorSerial: string;
  sensorType: SensorType;
  unit: string;
}

export interface EngineerOption {
  id: string;
  name: string;
}

/** Публичная часть сведений об объекте: без датчиков, инженера и остатков. */
export interface BuildingStatus {
  id: string;
  name: string;
  address: string;
  condition: ConditionCategory;
  /** Время последнего показания; null — показаний ещё не было. */
  assessedAt: string | null;
  sensorCounts: Record<ConditionCategory, number>;
  /** Доля измерений внутри интервала прогноза по дням, 0–1. */
  week: { ts: string; insideShare: number }[];
}

export type WarningAction = "acknowledge" | "close";

/** Как изменилось состояние объекта после действия с предупреждением. */
export interface BuildingConditionUpdate {
  buildingId: string;
  condition: ConditionCategory;
  newWarningsCount: number;
  sensorId: string;
  sensorCondition: ConditionCategory;
}

export interface WarningChangeResult {
  warning: WarningListItem;
  buildingUpdate: BuildingConditionUpdate;
}

/** Строка журнала показаний: измерение + прогноз и интервал заглушки. */
export interface ReadingLogRow {
  id: string;
  sensorId: string;
  serial: string;
  sensorType: SensorType;
  buildingName: string;
  unit: string;
  ts: string;
  value: number | null;
  temperature: number;
  quality: QualityFlag;
  predicted: number;
  lower: number;
  upper: number;
}

export interface SeriesPoint extends Reading {
  predicted: number;
  lower: number;
  upper: number;
}

/** Датчик и его ряд с прогнозом за выбранный период. */
export interface SensorSeries {
  sensor: Sensor;
  points: SeriesPoint[];
}
