import Box from "@mui/material/Box";
import { CONDITION_CATEGORIES, CONDITION_ORDER } from "@/shared/config/conditionCategories";
import type { ConditionCategory } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";
import { StatCard } from "@/shared/ui/StatCard";

export function ConditionSummary({ counts }: { counts: Record<ConditionCategory, number> }) {
  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
      }}
    >
      {CONDITION_ORDER.map((category) => (
        <StatCard
          key={category}
          value={counts[category]}
          accent={CONDITION_CATEGORIES[category].color}
        >
          <ConditionBadge category={category} />
        </StatCard>
      ))}
    </Box>
  );
}
