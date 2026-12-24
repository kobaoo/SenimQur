"use client";

import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useEffect, useRef, type SubmitEvent } from "react";
import { FormProvider } from "react-hook-form";
import { useAppSelector } from "@/core/store/hooks";
import type { EngineerOption } from "@/shared/types";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { useEngineers } from "../../hooks/useEngineers";
import { useRegistrationWizard } from "../../hooks/useRegistrationWizard";
import { STEPS } from "../../lib/steps";
import { RegistrationSuccess } from "../presentational/RegistrationSuccess";
import { ReviewSummary } from "../presentational/ReviewSummary";
import { WizardProgress } from "../presentational/WizardProgress";
import { BuildingStep } from "../steps/BuildingStep";
import { EquipmentStep } from "../steps/EquipmentStep";
import { ModelStep } from "../steps/ModelStep";
import { RulesStep } from "../steps/RulesStep";
import { WizardNavigationContainer } from "./WizardNavigationContainer";

export function RegistrationWizardContainer() {
  const userId = useAppSelector((state) => state.auth.user?.id);
  const { engineers, status, error, reload } = useEngineers();

  return (
    <AsyncContent status={status} error={error} onRetry={reload} skeletonRows={6}>
      {userId && <RegistrationWizard userId={userId} engineers={engineers} />}
    </AsyncContent>
  );
}

interface RegistrationWizardProps {
  userId: string;
  engineers: EngineerOption[];
}

function RegistrationWizard({ userId, engineers }: RegistrationWizardProps) {
  const wizard = useRegistrationWizard(userId, engineers);
  const { form, step, stepIndex, submitError, created } = wizard;

  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusedStep = useRef(stepIndex);

  // Иначе после «Далее» фокус остался бы внизу формы, и скринридер не сообщил бы о новом шаге.
  useEffect(() => {
    if (focusedStep.current === stepIndex) return;
    focusedStep.current = stepIndex;
    headingRef.current?.focus();
  }, [stepIndex]);

  if (created) return <RegistrationSuccess building={created} />;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step.key === "review") wizard.submit();
    else wizard.next();
  }

  return (
    <FormProvider {...form}>
      <Paper component="form" noValidate onSubmit={handleSubmit} sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack spacing={3}>
          <WizardProgress labels={STEPS.map(({ label }) => label)} current={stepIndex} />
          <Typography ref={headingRef} tabIndex={-1} variant="h5" component="h2">
            {step.label}
          </Typography>
          {submitError && <Alert severity="error">{submitError}</Alert>}
          {step.key === "building" && <BuildingStep />}
          {step.key === "equipment" && <EquipmentStep />}
          {step.key === "model" && <ModelStep />}
          {step.key === "rules" && <RulesStep engineers={engineers} />}
          {step.key === "review" && (
            <ReviewSummary
              values={form.getValues()}
              engineers={engineers}
              onEdit={wizard.goToStep}
            />
          )}
          <WizardNavigationContainer
            isFirst={stepIndex === 0}
            isReview={step.key === "review"}
            isEquipment={step.key === "equipment"}
            onBack={wizard.back}
          />
        </Stack>
      </Paper>
    </FormProvider>
  );
}
