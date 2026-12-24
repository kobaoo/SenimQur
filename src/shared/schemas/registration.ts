import { z } from "zod";
import { EXOGENOUS_INPUT_LABELS, SENSOR_TYPE_LABELS } from "@/shared/config/labels";
import type { ExogenousInput, SensorType } from "@/shared/types";

// Одна схема для формы и для API: правила и типы не могут разойтись.

const requiredText = (message: string) =>
  z.string().trim().min(1, message).max(120, "Не длиннее 120 символов");

const wholeNumber = (min: number, max: number) =>
  z
    .number("Укажите число")
    .int("Нужно целое число")
    .min(min, `Не меньше ${min}`)
    .max(max, `Не больше ${max}`);

const pastYear = (min: number) =>
  z
    .number("Укажите год")
    .int("Нужно целое число")
    .min(min, `Не раньше ${min}`)
    .refine((year) => year <= new Date().getFullYear(), "Год не может быть в будущем");

const threshold = z.number("Укажите число").positive("Должно быть больше нуля");

export const normalizeIdentifier = (value: string) => value.trim().toUpperCase();

/** Идентификаторы, которые должны быть уникальны во всей системе. */
export const identifierSchemas = {
  gatewayId: z
    .string()
    .transform(normalizeIdentifier)
    .pipe(
      z
        .string()
        .min(1, "Укажите ID шлюза")
        .regex(/^GW-[A-Z0-9]{2,10}$/, "Формат: GW- и 2–10 латинских букв или цифр"),
    ),
  serial: z
    .string()
    .transform(normalizeIdentifier)
    .pipe(
      z
        .string()
        .min(1, "Укажите серийный номер")
        .regex(/^SQ-\d{4,6}$/, "Формат: SQ- и 4–6 цифр"),
    ),
};

export type IdentifierField = keyof typeof identifierSchemas;

const buildingSchema = z
  .object({
    name: requiredText("Укажите название объекта"),
    address: requiredText("Укажите адрес"),
    structureType: z.enum(["frame", "panel", "brick", "monolithic"], "Выберите тип конструкции"),
    storeys: wholeNumber(1, 100),
    yearBuilt: pastYear(1800),
    seismicZone: wholeNumber(1, 12),
    isReconstructed: z.boolean(),
    reconstructionYear: z.number().nullable(),
  })
  .superRefine((building, ctx) => {
    if (!building.isReconstructed) return;
    const year = pastYear(building.yearBuilt).safeParse(building.reconstructionYear);
    if (!year.success) {
      ctx.addIssue({
        code: "custom",
        path: ["reconstructionYear"],
        message: year.error.issues[0].message,
      });
    }
  });

const gatewaySchema = z.object({
  id: identifierSchemas.gatewayId,
  location: requiredText("Укажите расположение шлюза"),
});

const sensorSchema = z.object({
  serial: identifierSchemas.serial,
  type: z.enum(["accelerometer", "strain", "inclinometer", "crack", "temperature_humidity"]),
  gatewayId: z.string().min(1, "Выберите шлюз"),
  location: requiredText("Укажите место установки"),
  sampleRateSec: wholeNumber(1, 86_400),
});

/** Номера строк, значение которых уже встретилось выше. */
function duplicateIndexes(values: string[]): number[] {
  return values.flatMap((value, index) => (values.indexOf(value) < index ? [index] : []));
}

const equipmentSchema = z
  .object({
    gateways: z.array(gatewaySchema).min(1, "Добавьте хотя бы один шлюз").max(10),
    sensors: z.array(sensorSchema).min(1, "Добавьте хотя бы один датчик").max(50),
  })
  .superRefine(({ gateways, sensors }, ctx) => {
    for (const index of duplicateIndexes(gateways.map((g) => g.id))) {
      ctx.addIssue({
        code: "custom",
        path: ["gateways", index, "id"],
        message: "Такой ID уже есть в форме",
      });
    }
    for (const index of duplicateIndexes(sensors.map((s) => s.serial))) {
      ctx.addIssue({
        code: "custom",
        path: ["sensors", index, "serial"],
        message: "Такой номер уже есть в форме",
      });
    }
    sensors.forEach((sensor, index) => {
      if (sensor.gatewayId && !gateways.some((g) => g.id === sensor.gatewayId)) {
        ctx.addIssue({
          code: "custom",
          path: ["sensors", index, "gatewayId"],
          message: "Выберите шлюз из списка",
        });
      }
    });
  });

const modelSchema = z.object({
  family: z.enum(["MLP", "CNN", "LSTM", "Transformer", "GNN", "PINN"]),
  horizonHours: wholeNumber(1, 168),
  level: z.union([z.literal(90), z.literal(95)]),
  inputs: z.array(z.enum(["temperature", "humidity", "load"])),
});

const rulesSchema = z.object({
  thresholds: z.array(
    z
      .object({
        sensorType: sensorSchema.shape.type,
        fixedWarn: threshold,
        fixedCritical: threshold,
      })
      .refine((rule) => rule.fixedWarn < rule.fixedCritical, {
        path: ["fixedCritical"],
        message: "Критический порог должен быть больше предупредительного",
      }),
  ),
  k: wholeNumber(1, 10),
  engineerId: z.string().min(1, "Выберите ответственного инженера"),
});

const INPUT_SENSOR: Record<ExogenousInput, SensorType> = {
  temperature: "temperature_humidity",
  humidity: "temperature_humidity",
  load: "strain",
};

export const registrationSchema = z
  .object({
    building: buildingSchema,
    equipment: equipmentSchema,
    model: modelSchema,
    rules: rulesSchema,
  })
  .superRefine(({ equipment, model, rules }, ctx) => {
    const usedTypes = new Set(equipment.sensors.map((s) => s.type));

    const unsupported = model.inputs.find((input) => !usedTypes.has(INPUT_SENSOR[input]));
    if (unsupported) {
      ctx.addIssue({
        code: "custom",
        path: ["model", "inputs"],
        message: `Для входа «${EXOGENOUS_INPUT_LABELS[unsupported]}» добавьте на шаге 2 датчик «${SENSOR_TYPE_LABELS[INPUT_SENSOR[unsupported]]}»`,
      });
    }

    for (const type of usedTypes) {
      if (!rules.thresholds.some((rule) => rule.sensorType === type)) {
        ctx.addIssue({
          code: "custom",
          path: ["rules", "thresholds"],
          message: `Не заданы пороги для датчика «${SENSOR_TYPE_LABELS[type]}»`,
        });
      }
    }
  });

export type RegistrationValues = z.infer<typeof registrationSchema>;
