import type { RegistrationValues } from "@/shared/schemas/registration";

/** Правильно заполненная форма. Тест меняет в копии только то, что проверяет. */
export function validRegistration(): RegistrationValues {
  return {
    building: {
      name: "Новая школа",
      address: "Алматы, ул. Новая, 1",
      structureType: "brick",
      storeys: 3,
      yearBuilt: 2000,
      seismicZone: 9,
      isReconstructed: false,
      reconstructionYear: null,
    },
    equipment: {
      gateways: [{ id: "GW-101", location: "Подвал" }],
      sensors: [
        {
          serial: "SQ-9001",
          type: "strain",
          gatewayId: "GW-101",
          location: "Колонна",
          sampleRateSec: 60,
        },
      ],
    },
    model: { family: "LSTM", horizonHours: 24, level: 95, inputs: ["load"] },
    rules: {
      thresholds: [{ sensorType: "strain", fixedWarn: 200, fixedCritical: 240 }],
      k: 3,
      engineerId: "u2",
    },
  };
}
