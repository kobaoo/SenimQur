import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import { StatCard } from "@/shared/ui/StatCard";

export function NewWarningsCard({ count }: { count: number }) {
  return (
    <StatCard value={count}>
      <Typography sx={{ mb: 1 }}>Новые предупреждения, ожидают подтверждения</Typography>
      <Button component={NextLink} href="/warnings" size="small" variant="outlined">
        Открыть список
      </Button>
    </StatCard>
  );
}
