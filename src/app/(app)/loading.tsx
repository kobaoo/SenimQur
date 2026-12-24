import Skeleton from "@mui/material/Skeleton";

export default function Loading() {
  return <Skeleton variant="rounded" height={320} role="status" aria-label="Загрузка" />;
}
