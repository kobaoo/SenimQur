"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useAppDispatch } from "@/core/store/hooks";
import { registrationSchema, type RegistrationValues } from "@/shared/schemas/registration";
import type { BuildingSummary, EngineerOption } from "@/shared/types";
import { createDefaultValues, syncThresholds } from "../lib/defaults";
import { clearDraft, loadDraft, saveDraft } from "../lib/draft";
import { STEPS, type FormStep } from "../lib/steps";
import { registerBuilding } from "../store/registrationSlice";

export function useRegistrationWizard(userId: string, engineers: EngineerOption[]) {
  const dispatch = useAppDispatch();
  const [stepIndex, setStepIndex] = useState(0);
  const [created, setCreated] = useState<BuildingSummary | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [initialValues] = useState(() => loadDraft(userId) ?? createDefaultValues(engineers));

  const form = useForm({
    defaultValues: initialValues,
    resolver: zodResolver(registrationSchema),
    mode: "onTouched",
  });

  useEffect(
    () =>
      form.subscribe({
        formState: { values: true },
        callback: ({ values }) => saveDraft(userId, values),
      }),
    [form, userId],
  );

  const goToStep = (key: FormStep) => setStepIndex(STEPS.findIndex((step) => step.key === key));

  const back = () => {
    setSubmitError(null);
    setStepIndex((index) => index - 1);
  };

  async function next() {
    const { key } = STEPS[stepIndex];
    if (key === "review") return;
    if (!(await form.trigger(key, { shouldFocus: true }))) return;
    if (key === "equipment") form.setValue("rules.thresholds", syncThresholds(form.getValues()));
    setSubmitError(null);
    setStepIndex(stepIndex + 1);
  }

  const submit = form.handleSubmit(
    async (values: RegistrationValues) => {
      setSubmitError(null);
      const result = await dispatch(registerBuilding(values));
      if (registerBuilding.fulfilled.match(result)) {
        clearDraft(userId);
        setCreated(result.payload);
        return;
      }
      setSubmitError(result.payload?.message ?? "Не удалось подключить объект");
      // 409: номер заняли, пока форма заполнялась. Исправить его можно только на шаге 2.
      if (result.payload?.status === 409) goToStep("equipment");
    },
    (errors) => {
      const failed = STEPS.find(({ key }) => key !== "review" && errors[key]);
      if (failed) goToStep(failed.key as FormStep);
    },
  );

  return {
    form,
    step: STEPS[stepIndex],
    stepIndex,
    back,
    next,
    goToStep,
    submit,
    submitError,
    created,
  };
}
