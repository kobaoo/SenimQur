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

/** Категория состояния. Иконка и текст дублируют цвет для тех, кто его не различает. */
export function ConditionBadge({ category }: { category: ConditionCategory }) {
  const { label, color } = CONDITION_CATEGORIES[category];
  const Icon = ICONS[category];

  return (
    <Chip
      size="small"
      variant="outlined"
      label={label}
      icon={<Icon />}
      sx={{ borderColor: color, "& .MuiChip-icon": { color } }}
    />
  );
}
