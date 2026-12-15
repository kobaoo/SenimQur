import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import type { ReactNode } from "react";
import type { RequestStatus } from "@/shared/types";

interface AsyncContentProps {
  status: RequestStatus;
  error: string | null;
  onRetry: () => void;
  skeletonRows?: number;
  children: ReactNode;
}

/** Единый вид загрузки и ошибки, чтобы каждый список не решал это по-своему. */
export function AsyncContent({
  status,
  error,
  onRetry,
  skeletonRows = 4,
  children,
}: AsyncContentProps) {
  if (status === "failed") {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={onRetry}>
            Повторить
          </Button>
        }
      >
        {error ?? "Не удалось загрузить данные"}
      </Alert>
    );
  }

  if (status !== "succeeded") {
    return (
      <Stack spacing={1} role="status" aria-label="Загрузка">
        {Array.from({ length: skeletonRows }, (_, index) => (
          <Skeleton key={index} variant="rounded" height={44} />
        ))}
      </Stack>
    );
  }

  return children;
}
