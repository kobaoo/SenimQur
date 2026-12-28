import { CONDITION_ORDER } from "@/shared/config/conditionCategories";
import { SENSOR_DEFAULTS } from "@/shared/config/sensorDefaults";
import { worstCondition } from "@/shared/lib/classifyCondition";
import { predictInterval, type FittedModel } from "@/shared/lib/standInForecast";
import type { BuildingQuery, SeriesQuery } from "@/shared/lib/urlQuery";
import {
  normalizeIdentifier,
  type IdentifierField,
  type RegistrationValues,
} from "@/shared/schemas/registration";
import type {
  Building,
  BuildingDetails,
  BuildingStatus,
  BuildingSummary,
  ConditionCategory,
  EdgeNode,
  EngineerOption,
  Reading,
  ReadingLogRow,
  Sensor,
  SensorSeries,
  User,
  Warning,
  WarningAction,
  WarningChangeResult,
  WarningListItem,
} from "@/shared/types";
import { evaluateSensor, fitSensorModel, isReliable } from "./evaluateSensor";
import { generateReadings, generateSensors, SERIES_END_MS } from "./generator";
import { seedBuildings, seedUsers } from "./seed";

type StoredBuilding = Omit<Building, "condition">;

interface MockDb {
  buildings: StoredBuilding[];
  sensors: Sensor[];
  gateways: EdgeNode[];
  warnings: Warning[];
  readings: Record<string, Reading[]>;
  models: Record<string, FittedModel>;
}

function createDb(): MockDb {
  const sensors = generateSensors();

  const gateways = seedBuildings.map<EdgeNode>((b) => ({
    id: `gw-${b.id}`,
    buildingId: b.id,
    status: b.id === "b6" ? "offline" : "online",
    lastSeen: new Date(SERIES_END_MS).toISOString(),
  }));

  const warnings: Warning[] = [];
  const readings: MockDb["readings"] = {};
  const models: MockDb["models"] = {};
  for (const sensor of sensors) {
    readings[sensor.id] = generateReadings(sensor);
    models[sensor.id] = fitSensorModel(readings[sensor.id]);
    const result = evaluateSensor(sensor, readings[sensor.id]);
    if (result.condition === "normal") continue;
    warnings.push({
      id: `w${warnings.length + 1}`,
      buildingId: sensor.buildingId,
      sensorId: sensor.id,
      createdAt: result.since,
      residual: result.residual,
      consecutiveOutside: result.consecutiveOutside,
      suggestedCategory: result.condition,
      status: "new",
    });
  }
  return { buildings: [...seedBuildings], sensors, gateways, warnings, readings, models };
}

// Next.js может загрузить модуль отдельно для разных маршрутов и при hot reload.
// globalThis гарантирует, что все они работают с одним и тем же состоянием.
const globalStore = globalThis as typeof globalThis & { senimqurDb?: MockDb };
const db = (globalStore.senimqurDb ??= createDb());

export function canAccessBuilding(user: User, buildingId: string): boolean {
  return user.role === "admin" || accessibleBuildingIds(user).includes(buildingId);
}

/** Назначенные объекты и те, которые пользователь ведёт как инженер. */
export function accessibleBuildingIds(user: User): string[] {
  const managed = db.buildings.filter((b) => b.engineerId === user.id).map((b) => b.id);
  return [...new Set([...user.buildingIds, ...managed])];
}

// Закрытое предупреждение = инженер проверил датчик, поэтому на состояние оно больше не влияет.
function sensorCondition(sensorId: string): ConditionCategory {
  return worstCondition(
    db.warnings
      .filter((w) => w.sensorId === sensorId && w.status !== "closed")
      .map((w) => w.suggestedCategory),
  );
}

function toSummary(building: StoredBuilding): BuildingSummary {
  const sensors = db.sensors.filter((s) => s.buildingId === building.id);
  return {
    ...building,
    condition: worstCondition(sensors.map((s) => sensorCondition(s.id))),
    sensorCount: sensors.length,
    newWarningsCount: db.warnings.filter(
      (w) => w.buildingId === building.id && w.status === "new",
    ).length,
  };
}

function toWarningItem(warning: Warning): WarningListItem {
  const sensor = db.sensors.find((s) => s.id === warning.sensorId)!;
  const building = db.buildings.find((b) => b.id === warning.buildingId)!;
  return {
    ...warning,
    buildingName: building.name,
    sensorSerial: sensor.serial,
    sensorType: sensor.type,
    unit: sensor.unit,
  };
}

export function listBuildings(user: User, query: BuildingQuery): BuildingSummary[] {
  const text = query.q.trim().toLowerCase();
  return db.buildings
    .filter((b) => canAccessBuilding(user, b.id))
    .map(toSummary)
    .filter(
      (b) =>
        (query.condition === "all" || b.condition === query.condition) &&
        `${b.name} ${b.address}`.toLowerCase().includes(text),
    )
    .sort((a, b) => {
      if (query.sort === "condition") {
        return CONDITION_ORDER.indexOf(b.condition) - CONDITION_ORDER.indexOf(a.condition);
      }
      if (query.sort === "warnings") return b.newWarningsCount - a.newWarningsCount;
      return a.name.localeCompare(b.name, "ru");
    });
}

/** null — датчика нет или он установлен в другом здании. */
export function getSensorSeries(
  buildingId: string,
  sensorId: string,
  { days, level }: SeriesQuery,
): SensorSeries | null {
  const sensor = db.sensors.find((s) => s.id === sensorId && s.buildingId === buildingId);
  if (!sensor) return null;

  const points = (db.readings[sensorId] ?? []).slice(-days * 24).map((reading) => ({
    ...reading,
    ...predictInterval(db.models[sensorId], reading.temperature, level === 90 ? 0.9 : 0.95),
  }));
  return { sensor, points };
}

export function getBuildingDetails(id: string): BuildingDetails | null {
  const building = db.buildings.find((b) => b.id === id);
  if (!building) return null;
  return {
    ...toSummary(building),
    engineerName: seedUsers.find((u) => u.id === building.engineerId)!.name,
    gateways: db.gateways.filter((g) => g.buildingId === id),
    sensors: db.sensors
      .filter((s) => s.buildingId === id)
      .map((s) => ({ ...s, condition: sensorCondition(s.id) })),
  };
}

const STATUS_DAYS = 7;

/** Сведения для публичной страницы. */
export function getBuildingStatus(id: string): BuildingStatus | null {
  const building = db.buildings.find((b) => b.id === id);
  if (!building) return null;
  const { name, address, condition } = toSummary(building);
  const sensors = db.sensors.filter((s) => s.buildingId === id);

  const sensorCounts = { normal: 0, serviceable: 0, limited: 0, emergency: 0 };
  for (const sensor of sensors) sensorCounts[sensorCondition(sensor.id)]++;

  const series = sensors.flatMap((s) => (db.readings[s.id] ? [db.readings[s.id]] : []));
  const week = Array.from({ length: series.length > 0 ? STATUS_DAYS : 0 }, (_, day) => {
    const start = series[0].length - (STATUS_DAYS - day) * 24;
    const points = series.flatMap((s) => s.slice(start, start + 24)).filter(isReliable);
    const inside = points.filter(({ sensorId, temperature, value }) => {
      const { lower, upper } = predictInterval(db.models[sensorId], temperature);
      return value >= lower && value <= upper;
    });
    return { ts: series[0][start].ts, insideShare: inside.length / points.length };
  });

  return {
    id,
    name,
    address,
    condition,
    assessedAt: series[0]?.at(-1)?.ts ?? null,
    sensorCounts,
    week,
  };
}

export function listWarnings(user: User): WarningListItem[] {
  return db.warnings
    .filter((w) => canAccessBuilding(user, w.buildingId))
    .map(toWarningItem)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function findWarning(id: string): Warning | undefined {
  return db.warnings.find((w) => w.id === id);
}

/** Допустимы только переходы new → acknowledged → closed; иначе возвращает null. */
export function changeWarning(
  warning: Warning,
  action: WarningAction,
  user: User,
): WarningChangeResult | null {
  if (action === "acknowledge" && warning.status === "new") {
    warning.status = "acknowledged";
    warning.acknowledgedBy = user.name;
  } else if (action === "close" && warning.status === "acknowledged") {
    warning.status = "closed";
  } else {
    return null;
  }

  const summary = toSummary(db.buildings.find((b) => b.id === warning.buildingId)!);
  return {
    warning: toWarningItem(warning),
    buildingUpdate: {
      buildingId: summary.id,
      condition: summary.condition,
      newWarningsCount: summary.newWarningsCount,
      sensorId: warning.sensorId,
      sensorCondition: sensorCondition(warning.sensorId),
    },
  };
}

/** Последние `rows` показаний по всем доступным датчикам, новые сверху. */
export function listReadingLog(user: User, rows: number): ReadingLogRow[] {
  const sensors = db.sensors.filter(
    (s) => db.readings[s.id] && canAccessBuilding(user, s.buildingId),
  );
  const perSensor = Math.ceil(rows / Math.max(sensors.length, 1));
  const log: ReadingLogRow[] = [];

  for (const sensor of sensors) {
    const buildingName = db.buildings.find((b) => b.id === sensor.buildingId)!.name;
    const model = db.models[sensor.id];
    for (const reading of db.readings[sensor.id].slice(-perSensor)) {
      const { predicted, lower, upper } = predictInterval(model, reading.temperature);
      log.push({
        ...reading,
        id: `${sensor.id}-${reading.ts}`,
        serial: sensor.serial,
        sensorType: sensor.type,
        buildingName,
        unit: sensor.unit,
        predicted: Number(predicted.toFixed(4)),
        lower: Number(lower.toFixed(4)),
        upper: Number(upper.toFixed(4)),
      });
    }
  }

  return log
    .sort((a, b) => b.ts.localeCompare(a.ts) || a.serial.localeCompare(b.serial))
    .slice(0, rows);
}

/** Инженер регистрирует объект только на себя, администратор — на любого инженера. */
export function listEngineers(user: User): EngineerOption[] {
  return seedUsers
    .filter((u) => u.role === "engineer" && (user.role === "admin" || u.id === user.id))
    .map(({ id, name }) => ({ id, name }));
}

export function isIdentifierTaken(field: IdentifierField, value: string): boolean {
  const used =
    field === "serial" ? db.sensors.map((s) => s.serial) : db.gateways.map((g) => g.id);
  return used.some((item) => normalizeIdentifier(item) === value);
}

export function findTakenIdentifier({ equipment }: RegistrationValues): string | undefined {
  return (
    equipment.gateways.find((g) => isIdentifierTaken("gatewayId", g.id))?.id ??
    equipment.sensors.find((s) => isIdentifierTaken("serial", s.serial))?.serial
  );
}

/** Показаний у новых датчиков ещё нет: они появятся, когда шлюз начнёт передавать данные. */
export function registerBuilding(values: RegistrationValues): BuildingSummary {
  const { isReconstructed, reconstructionYear, ...info } = values.building;
  const { thresholds, engineerId, k } = values.rules;

  const building: StoredBuilding = {
    ...info,
    id: `b${db.buildings.length + 1}`,
    engineerId,
    reconstructionYear: (isReconstructed && reconstructionYear) || undefined,
    monitoring: { ...values.model, k },
  };
  db.buildings.push(building);

  for (const gateway of values.equipment.gateways) {
    db.gateways.push({ ...gateway, buildingId: building.id, status: "offline", lastSeen: null });
  }
  for (const sensor of values.equipment.sensors) {
    const { fixedWarn, fixedCritical } = thresholds.find((t) => t.sensorType === sensor.type)!;
    db.sensors.push({
      ...sensor,
      id: `s${db.sensors.length + 1}`,
      buildingId: building.id,
      unit: SENSOR_DEFAULTS[sensor.type].unit,
      fixedWarn,
      fixedCritical,
    });
  }
  return toSummary(building);
}
