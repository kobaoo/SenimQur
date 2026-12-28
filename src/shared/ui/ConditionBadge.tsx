import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DangerousIcon from "@mui/icons-material/Dangerous";
import InfoIcon from "@mui/icons-material/Info";
import WarningIcon from "@mui/icons-material/Warning";
import Chip from "@mui/material/Chip";
import { CONDITION_CATEGORIES } from "@/shared/config/conditionCategories";
import type { ConditionCategory } from "@/shared/types";

const ICONS = {
  normal: CheckCircleIcon,
  serviceable: InfoIcon,
  limited: WarningIcon,
  emergency: DangerousIcon,
};

interface ConditionBadgeProps {
  category: ConditionCategory;
  size?: "small" | "medium";
}

/** Категория состояния. Иконка и текст дублируют цвет для тех, кто его не различает. */
export function ConditionBadge({ category, size = "small" }: ConditionBadgeProps) {
  const { label, color } = CONDITION_CATEGORIES[category];
  const Icon = ICONS[category];

  return (
    <Chip
      size={size}
      variant="outlined"
      label={label}
      icon={<Icon />}
      sx={{
        borderColor: color,
        borderRadius: "var(--radius-pill)",
        bgcolor: `color-mix(in srgb, ${color} 10%, transparent)`,
        "& .MuiChip-icon": { color },
      }}
    />
  );
}
