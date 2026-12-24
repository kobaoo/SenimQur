import { SENSOR_DEFAULTS } from "@/shared/config/sensorDefaults";
import type { RegistrationValues } from "@/shared/schemas/registration";
import type { EngineerOption, SensorType } from "@/shared/types";

// Пустое поле ввода. Схема такое значение не пропустит, а null переживает JSON в черновике.
const EMPTY_NUMBER = null as unknown as number;
const NOT_SELECTED = "" as RegistrationValues["building"]["structureType"];

export const newGateway = () => ({ id: "", location: "" });

export const newSensor = (gatewayId = "") => ({
  serial: "",
  type: "strain" as SensorType,
  gatewayId,
  location: "",
  sampleRateSec: SENSOR_DEFAULTS.strain.sampleRateSec,
});

export function createDefaultValues(engineers: EngineerOption[]): RegistrationValues {
  return {
    building: {
      name: "",
      address: "",
      structureType: NOT_SELECTED,
      storeys: EMPTY_NUMBER,
      yearBuilt: EMPTY_NUMBER,
      seismicZone: EMPTY_NUMBER,
      isReconstructed: false,
      reconstructionYear: null,
    },
    equipment: { gateways: [newGateway()], sensors: [newSensor()] },
    model: { family: "LSTM", horizonHours: 24, level: 95, inputs: [] },
    rules: {
      thresholds: [],
      k: 3,
      engineerId: engineers.length === 1 ? engineers[0].id : "",
    },
  };
}

/** Пороги нужны только для выбранных типов датчиков; введённые ранее значения сохраняются. */
export function syncThresholds({ equipment, rules }: RegistrationValues) {
  const types = [...new Set(equipment.sensors.map((sensor) => sensor.type))];
  return types.map((sensorType) => {
    const { fixedWarn, fixedCritical } = SENSOR_DEFAULTS[sensorType];
    const existing = rules.thresholds.find((rule) => rule.sensorType === sensorType);
    return existing ?? { sensorType, fixedWarn, fixedCritical };
  });
}
