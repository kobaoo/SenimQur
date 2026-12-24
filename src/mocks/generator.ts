import { SENSOR_DEFAULTS } from "@/shared/config/sensorDefaults";
import type { QualityFlag, Reading, Sensor, SensorType } from "@/shared/types";
import { createRandom, gaussian } from "./prng";
import { seedBuildings, seedDamage } from "./seed";

const HOUR_MS = 3_600_000;
const SEED = 20261201;

// Дата окончания ряда фиксирована: с Date.now() данные менялись бы при каждом запуске.
export const SERIES_END_MS = Date.UTC(2026, 11, 1);
export const SERIES_HOURS = 90 * 24;
export const TRAIN_HOURS = 30 * 24;
const DAMAGE_START_HOUR = 75 * 24;
const DRIFT_FAULT_HOURS = 12;

interface SensorProfile {
  base: number;
  tempCoefficient: number;
  sigma: number;
}

const PROFILES: Record<SensorType, SensorProfile> = {
  accelerometer: { base: 12, tempCoefficient: 0.05, sigma: 0.4 },
  strain: { base: 120, tempCoefficient: 2.2, sigma: 4 },
  inclinometer: { base: 1.2, tempCoefficient: 0.01, sigma: 0.05 },
  crack: { base: 0.4, tempCoefficient: -0.004, sigma: 0.015 },
  temperature_humidity: { base: 0, tempCoefficient: 1, sigma: 0.4 },
};

const SENSOR_TYPES = Object.keys(PROFILES) as SensorType[];
const LOCATIONS = [
  "Фундамент",
  "Колонна К-3",
  "Плита, 2 этаж",
  "Несущая стена",
  "Узел стыка",
  "Подвал",
  "Перекрытие",
  "Кровля",
];

export function generateSensors(): Sensor[] {
  const random = createRandom(SEED);
  const sensors: Sensor[] = [];

  for (const building of seedBuildings) {
    const count = 5 + Math.floor(random() * 4); // 5–8 датчиков
    for (let i = 0; i < count; i++) {
      const type = SENSOR_TYPES[i % SENSOR_TYPES.length];
      const number = sensors.length + 1;
      sensors.push({
        id: `s${number}`,
        buildingId: building.id,
        gatewayId: `gw-${building.id}`,
        serial: `SQ-${String(number).padStart(4, "0")}`,
        type,
        location: LOCATIONS[i],
        ...SENSOR_DEFAULTS[type],
      });
    }
  }
  return sensors;
}

/** Температура воздуха = сезонная + суточная составляющие. */
function temperatureAt(ms: number): number {
  const date = new Date(ms);
  const dayOfYear = (ms - Date.UTC(date.getUTCFullYear(), 0, 1)) / (24 * HOUR_MS);
  const seasonal = 8 + 16 * Math.cos((2 * Math.PI * (dayOfYear - 200)) / 365);
  const daily = 5 * Math.sin((2 * Math.PI * (date.getUTCHours() - 4)) / 24);
  return seasonal + daily;
}

function damageShift(sensor: Sensor, hour: number): number {
  const damage = seedDamage[sensor.buildingId];
  if (!damage?.sensorTypes.includes(sensor.type) || hour < DAMAGE_START_HOUR) return 0;

  const full = damage.sigmas * PROFILES[sensor.type].sigma;
  if (damage.kind === "jump") return full;
  return (full * (hour - DAMAGE_START_HOUR)) / (SERIES_HOURS - 1 - DAMAGE_START_HOUR);
}

/** Почасовой ряд за 90 дней: значение = база + a·T(t) + тренд + шум + (повреждение). */
export function generateReadings(sensor: Sensor): Reading[] {
  const profile = PROFILES[sensor.type];
  // Свой seed у каждого датчика: ряд не зависит от порядка генерации остальных.
  const random = createRandom(SEED + Number(sensor.id.slice(1)) * 1000);
  const base = profile.base * (0.95 + random() * 0.1);

  // У части датчиков — короткий сбой самого прибора в середине ряда.
  const hasFault = random() < 0.3;
  const faultStart = TRAIN_HOURS + Math.floor(random() * 30 * 24);

  const readings: Reading[] = [];
  let lastGoodValue = base;

  for (let hour = 0; hour < SERIES_HOURS; hour++) {
    const ms = SERIES_END_MS - (SERIES_HOURS - 1 - hour) * HOUR_MS;
    const temperature = temperatureAt(ms);
    const trend = (0.2 * profile.sigma * hour) / SERIES_HOURS;
    const noise = profile.sigma * gaussian(random);

    let value: number | null =
      base + profile.tempCoefficient * temperature + trend + noise + damageShift(sensor, hour);
    let quality: QualityFlag = "ok";

    const defect = random();
    const faultHour = hour - faultStart;
    if (hasFault && faultHour >= 0 && faultHour < DRIFT_FAULT_HOURS) {
      quality = "drift";
      value += (4 * profile.sigma * (faultHour + 1)) / DRIFT_FAULT_HOURS;
    } else if (defect < 0.01) {
      quality = "missing";
      value = null;
    } else if (defect < 0.02) {
      quality = "reconstructed";
      value = lastGoodValue; // пропуск заполнен последним исправным значением
    } else {
      lastGoodValue = value;
    }

    readings.push({
      sensorId: sensor.id,
      ts: new Date(ms).toISOString(),
      value: value === null ? null : Number(value.toFixed(4)),
      temperature: Number(temperature.toFixed(2)),
      quality,
    });
  }
  return readings;
}
