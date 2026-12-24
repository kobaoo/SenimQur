import { withUser } from "@/core/server/http";
import { toPublicUser } from "@/core/server/session";
import { seedUsers } from "@/mocks/seed";
import { ADMIN_ROLES } from "@/shared/config/roles";

export async function GET(request: Request) {
  return withUser(request, ADMIN_ROLES, () => Response.json(seedUsers.map(toPublicUser)));
}
