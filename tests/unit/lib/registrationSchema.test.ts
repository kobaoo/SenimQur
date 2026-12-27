import { registrationSchema, type RegistrationValues } from "@/shared/schemas/registration";
import { validRegistration } from "../../helpers/registration";

/** Портит правильную форму и возвращает ошибки в виде «путь: сообщение». */
function errorsAfter(change: (values: RegistrationValues) => void): string[] {
  const values = validRegistration();
  change(values);
  const result = registrationSchema.safeParse(values);
  return result.success
    ? []
    : result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
}

const sensor = () => validRegistration().equipment.sensors[0];

describe("registrationSchema", () => {
  test("правильная форма проходит", () => {
    expect(errorsAfter(() => {})).toEqual([]);
  });

  test("номера приводятся к верхнему регистру без пробелов", () => {
    const values = validRegistration();
    values.equipment.sensors[0].serial = " sq-9001 ";
    expect(registrationSchema.parse(values).equipment.sensors[0].serial).toBe("SQ-9001");
  });

  test.each<[string, (v: RegistrationValues) => void, string]>([
    ["пустое название", (v) => (v.building.name = "  "), "building.name: Укажите название объекта"],
    ["0 этажей", (v) => (v.building.storeys = 0), "building.storeys: Не меньше 1"],
    ["101 этаж", (v) => (v.building.storeys = 101), "building.storeys: Не больше 100"],
    ["дробная этажность", (v) => (v.building.storeys = 2.5), "building.storeys: Нужно целое число"],
    [
      "год в будущем",
      (v) => (v.building.yearBuilt = 2999),
      "building.yearBuilt: Год не может быть в будущем",
    ],
    [
      "формат серийного номера",
      (v) => (v.equipment.sensors[0].serial = "ABC"),
      "equipment.sensors.0.serial: Формат: SQ- и 4–6 цифр",
    ],
    ["k больше 10", (v) => (v.rules.k = 11), "rules.k: Не больше 10"],
  ])("поле: %s", (_, change, expected) => {
    expect(errorsAfter(change)).toContain(expected);
  });

  test.each<[string, (v: RegistrationValues) => void, string]>([
    [
      "реконструкция раньше постройки",
      (v) => Object.assign(v.building, { isReconstructed: true, reconstructionYear: 1990 }),
      "building.reconstructionYear: Не раньше 2000",
    ],
    [
      "два одинаковых шлюза",
      (v) => v.equipment.gateways.push({ id: "gw-101", location: "Крыша" }),
      "equipment.gateways.1.id: Такой ID уже есть в форме",
    ],
    [
      "два одинаковых датчика",
      (v) => v.equipment.sensors.push(sensor()),
      "equipment.sensors.1.serial: Такой номер уже есть в форме",
    ],
    [
      "датчик ссылается на неизвестный шлюз",
      (v) => (v.equipment.sensors[0].gatewayId = "GW-999"),
      "equipment.sensors.0.gatewayId: Выберите шлюз из списка",
    ],
    [
      "предупредительный порог равен критическому",
      (v) => (v.rules.thresholds[0].fixedWarn = 240),
      "rules.thresholds.0.fixedCritical: Критический порог должен быть больше предупредительного",
    ],
    [
      "внешний фактор без нужного датчика",
      (v) => (v.model.inputs = ["humidity"]),
      "model.inputs: Для входа «Влажность» добавьте на шаге 2 датчик «Температура и влажность»",
    ],
    [
      "нет порогов для типа датчика",
      (v) => (v.rules.thresholds = []),
      "rules.thresholds: Не заданы пороги для датчика «Тензодатчик»",
    ],
  ])("связь полей: %s", (_, change, expected) => {
    expect(errorsAfter(change)).toEqual([expected]);
  });

  test("реконструкция после постройки допустима", () => {
    expect(
      errorsAfter((v) =>
        Object.assign(v.building, { isReconstructed: true, reconstructionYear: 2010 }),
      ),
    ).toEqual([]);
  });
});
