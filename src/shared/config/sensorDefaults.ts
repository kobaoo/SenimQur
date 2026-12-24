import type { SensorType } from "@/shared/types";

interface SensorDefaults {
  unit: string;
  sampleRateSec: number;
  fixedWarn: number;
  fixedCritical: number;
}

export const SENSOR_DEFAULTS: Record<SensorType, SensorDefaults> = {
  accelerometer: { unit: "мм/с²", sampleRateSec: 1, fixedWarn: 16, fixedCritical: 20 },
  strain: { unit: "мкε", sampleRateSec: 60, fixedWarn: 200, fixedCritical: 240 },
  inclinometer: { unit: "мм/м", sampleRateSec: 300, fixedWarn: 2, fixedCritical: 2.5 },
  crack: { unit: "мм", sampleRateSec: 3600, fixedWarn: 0.7, fixedCritical: 0.9 },
  temperature_humidity: { unit: "°C", sampleRateSec: 600, fixedWarn: 40, fixedCritical: 50 },
};
