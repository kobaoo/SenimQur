"use client";

import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useFormState } from "react-hook-form";
import { useIdentifiersStatus } from "../../hooks/useIdentifiersStatus";

const BLOCK_REASONS = {
  available: "",
  checking: "Дождитесь проверки номеров",
  taken: "Есть занятые номера: замените их",
  error: "Не все номера проверены: повторите проверку",
};

interface WizardNavigationContainerProps {
  isFirst: boolean;
  isReview: boolean;
  /** Номера вводятся на этом шаге, поэтому он ждёт их проверки. */
  isEquipment: boolean;
  onBack: () => void;
}

export function WizardNavigationContainer({
  isFirst,
  isReview,
  isEquipment,
  onBack,
}: WizardNavigationContainerProps) {
  const { isSubmitting } = useFormState();
  const identifiersStatus = useIdentifiersStatus();
  const reason = isEquipment || isReview ? BLOCK_REASONS[identifiersStatus] : "";

  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: "center", flexWrap: "wrap" }} useFlexGap>
      <Button onClick={onBack} disabled={isFirst || isSubmitting}>
        Назад
      </Button>
      <Button type="submit" variant="contained" disabled={reason !== "" || isSubmitting}>
        {!isReview ? "Далее" : isSubmitting ? "Отправляем…" : "Подключить объект"}
      </Button>
      <Typography role="status" variant="body2" color="text.secondary">
        {reason}
      </Typography>
    </Stack>
  );
}
