import type {
  BuildingDetails,
  BuildingSummary,
  ReadingLogRow,
  SensorSeries,
  User,
  WarningListItem,
} from "@/shared/types";

export const admin: User = {
  id: "u1",
  name: "Админ",
  email: "admin@test",
  role: "admin",
  buildingIds: [],
};
export const engineer: User = {
  id: "u2",
  name: "Инженер",
  email: "engineer@test",
  role: "engineer",
  buildingIds: ["b1", "b2"],
};
export const viewer: User = {
  id: "u3",
  name: "Наблюдатель",
  email: "viewer@test",
  role: "viewer",
  buildingIds: ["b1"],
};

export const PASSWORD = "secret";

export const school: BuildingSummary = {
  id: "b1",
  name: "Школа",
  address: "Алматы, ул. Учебная, 5",
  structureType: "brick",
  storeys: 3,
  yearBuilt: 1978,
  seismicZone: 9,
  condition: "emergency",
  engineerId: "u2",
  newWarningsCount: 1,
  sensorCount: 1,
};
export const clinic: BuildingSummary = {
  ...school,
  id: "b2",
  name: "Поликлиника",
  address: "Шымкент, ул. Условная, 17",
  condition: "normal",
  newWarningsCount: 0,
};

export const schoolDetails: BuildingDetails = {
  ...school,
  engineerName: "Инженер",
  gateways: [
    { id: "gw-b1", buildingId: "b1", status: "online", lastSeen: "2026-12-01T00:00:00.000Z" },
  ],
  sensors: [
    {
      id: "s1",
      buildingId: "b1",
      gatewayId: "gw-b1",
      serial: "SQ-0001",
      type: "crack",
      location: "Фундамент",
      unit: "мм",
      sampleRateSec: 3600,
      fixedWarn: 0.7,
      fixedCritical: 0.9,
      condition: "emergency",
    },
  ],
};

export const newWarning: WarningListItem = {
  id: "w1",
  buildingId: "b1",
  sensorId: "s1",
  createdAt: "2026-11-30T12:00:00.000Z",
  residual: 0.5,
  consecutiveOutside: 5,
  suggestedCategory: "emergency",
  status: "new",
  buildingName: "Школа",
  sensorSerial: "SQ-0001",
  sensorType: "crack",
  unit: "мм",
};
export const clinicWarning: WarningListItem = {
  ...newWarning,
  id: "w2",
  buildingId: "b2",
  sensorId: "s2",
  buildingName: "Поликлиника",
  sensorSerial: "SQ-0002",
  status: "acknowledged",
  acknowledgedBy: "Инженер",
};

export function makeReading(overrides: Partial<ReadingLogRow> = {}): ReadingLogRow {
  const row = {
    sensorId: "s1",
    serial: "SQ-0001",
    sensorType: "crack" as const,
    buildingName: "Школа",
    unit: "мм",
    ts: "2026-11-30T12:00:00.000Z",
    value: 10,
    temperature: 5,
    quality: "ok" as const,
    predicted: 10,
    lower: 8,
    upper: 12,
    ...overrides,
  };
  return { id: `${row.sensorId}-${row.ts}`, ...row };
}

export const crackSeries: SensorSeries = {
  sensor: schoolDetails.sensors[0],
  points: [makeReading()],
};
