import type { Building, SensorType, User } from "@/shared/types";

// Вымышленные объекты и локальные тестовые учётные записи, не реальные данные.

export interface SeedUser extends User {
  password: string;
}

const TEST_PASSWORD = "Test1234!";

export const seedUsers: SeedUser[] = [
  {
    id: "u1",
    name: "Админ Тестовый",
    email: "admin@senimqur.test",
    role: "admin",
    buildingIds: [],
    password: TEST_PASSWORD,
  },
  {
    id: "u2",
    name: "Инженер Тестовый",
    email: "engineer@senimqur.test",
    role: "engineer",
    buildingIds: ["b1", "b2", "b5", "b7"],
    password: TEST_PASSWORD,
  },
  {
    id: "u3",
    name: "Наблюдатель Тестовый",
    email: "viewer@senimqur.test",
    role: "viewer",
    buildingIds: ["b1", "b2"],
    password: TEST_PASSWORD,
  },
  {
    id: "u4",
    name: "Второй Инженер",
    email: "engineer2@senimqur.test",
    role: "engineer",
    buildingIds: ["b3", "b4", "b6", "b8"],
    password: TEST_PASSWORD,
  },
];

// Категория не хранится: она всегда вычисляется по датчикам.
export const seedBuildings: Omit<Building, "condition">[] = [
  { id: "b1", name: "ЖК «Алатау», блок A", address: "Алматы, ул. Примерная, 12", structureType: "monolithic", storeys: 16, yearBuilt: 2014, seismicZone: 9, engineerId: "u2" },
  { id: "b2", name: "Школа №101", address: "Алматы, ул. Учебная, 5", structureType: "brick", storeys: 3, yearBuilt: 1978, seismicZone: 9, engineerId: "u2" },
  { id: "b3", name: "Бизнес-центр «Есиль»", address: "Астана, пр. Образцовый, 30", structureType: "frame", storeys: 22, yearBuilt: 2018, seismicZone: 5, engineerId: "u4" },
  { id: "b4", name: "Жилой дом, 9 этажей", address: "Астана, ул. Тестовая, 8", structureType: "panel", storeys: 9, yearBuilt: 1986, seismicZone: 5, engineerId: "u4" },
  { id: "b5", name: "Поликлиника №4", address: "Шымкент, ул. Условная, 17", structureType: "panel", storeys: 5, yearBuilt: 1991, seismicZone: 8, engineerId: "u2" },
  { id: "b6", name: "Спортивный комплекс", address: "Астана, ул. Макетная, 2", structureType: "frame", storeys: 4, yearBuilt: 2011, seismicZone: 5, engineerId: "u4" },
  { id: "b7", name: "Общежитие №2", address: "Тараз, ул. Модельная, 21", structureType: "brick", storeys: 5, yearBuilt: 1969, seismicZone: 8, engineerId: "u2" },
  { id: "b8", name: "Торговый центр «Сарыарка»", address: "Караганда, пр. Демонстрационный, 44", structureType: "monolithic", storeys: 6, yearBuilt: 2009, seismicZone: 6, engineerId: "u4" },
];

export interface Damage {
  kind: "jump" | "drift";
  /** Итоговая величина отклонения в единицах шума датчика (σ). */
  sigmas: number;
  sensorTypes: SensorType[];
}

// Три объекта с внедрённым повреждением. Прогноз о нём «не знает», поэтому остаток растёт.
export const seedDamage: Record<string, Damage> = {
  b2: { kind: "jump", sigmas: 9, sensorTypes: ["strain", "crack"] },
  b5: { kind: "drift", sigmas: 3.2, sensorTypes: ["inclinometer", "strain"] },
  b7: { kind: "drift", sigmas: 3, sensorTypes: ["crack", "inclinometer"] },
};
