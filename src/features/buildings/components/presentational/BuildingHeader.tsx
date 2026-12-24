import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import type { BuildingDetails } from "@/shared/types";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";

interface BuildingHeaderProps {
  building: BuildingDetails;
  listHref: string;
}

export function BuildingHeader({ building, listHref }: BuildingHeaderProps) {
  return (
    <div>
      <Link component={NextLink} href={listHref}>
        ← К списку объектов
      </Link>
      <Stack direction="row" spacing={2} sx={{ alignItems: "center", flexWrap: "wrap", mt: 1 }}>
        <Typography variant="h4" component="h1">
          {building.name}
        </Typography>
        <ConditionBadge category={building.condition} />
      </Stack>
    </div>
  );
}
