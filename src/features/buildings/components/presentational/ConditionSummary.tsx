import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { CONDITION_ORDER } from "@/shared/config/conditionCategories";
import type { ConditionCategory } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";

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
        <Paper key={category} sx={{ p: 2 }}>
          <Typography variant="h3" component="p">
            {counts[category]}
          </Typography>
          <ConditionBadge category={category} />
        </Paper>
      ))}
    </Box>
  );
}
