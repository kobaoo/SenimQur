import { withUser } from "@/core/server/http";
import { toPublicUser } from "@/core/server/session";
import { accessibleBuildingIds } from "@/mocks/db";
import { seedUsers } from "@/mocks/seed";
import { ADMIN_ROLES } from "@/shared/config/roles";

export async function GET(request: Request) {
  return withUser(request, ADMIN_ROLES, () =>
    Response.json(
      seedUsers.map((u) => ({ ...toPublicUser(u), buildingIds: accessibleBuildingIds(u) })),
    ),
  );
}
