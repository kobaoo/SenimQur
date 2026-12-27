import { createDefaultValues, syncThresholds } from "@/features/registration/lib/defaults";
import { clearDraft, loadDraft, saveDraft } from "@/features/registration/lib/draft";
import { validRegistration } from "../../helpers/registration";

test("единственный инженер выбирается сразу, из нескольких нужно выбрать", () => {
  const one = [{ id: "u2", name: "Инженер" }];
  expect(createDefaultValues(one).rules.engineerId).toBe("u2");
  expect(createDefaultValues([...one, { id: "u4", name: "Второй" }]).rules.engineerId).toBe("");
});

test("пороги: введённые сохраняются, для новых типов берутся стандартные", () => {
  const values = validRegistration();
  values.rules.thresholds[0].fixedWarn = 150;
  values.equipment.sensors.push({ ...values.equipment.sensors[0], type: "crack" });

  expect(syncThresholds(values)).toEqual([
    { sensorType: "strain", fixedWarn: 150, fixedCritical: 240 },
    { sensorType: "crack", fixedWarn: 0.7, fixedCritical: 0.9 },
  ]);
});

test("черновик виден только своему пользователю", () => {
  saveDraft("u1", validRegistration());
  expect(loadDraft("u1")).toEqual(validRegistration());
  expect(loadDraft("u2")).toBeUndefined();
  clearDraft("u1");
  expect(loadDraft("u1")).toBeUndefined();
});
