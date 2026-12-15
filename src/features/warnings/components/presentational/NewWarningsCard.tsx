import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";

export function NewWarningsCard({ count }: { count: number }) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h3" component="p">
        {count}
      </Typography>
      <Typography sx={{ mb: 1 }}>Новые предупреждения, ожидают подтверждения</Typography>
      <Button component={NextLink} href="/warnings" size="small" variant="outlined">
        Открыть список
      </Button>
    </Paper>
  );
}
