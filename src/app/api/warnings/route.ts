import { withUser } from "@/core/server/http";
import { listWarnings } from "@/mocks/db";
import { WARNING_ROLES } from "@/shared/config/roles";

export async function GET(request: Request) {
  return withUser(request, WARNING_ROLES, (user) => Response.json(listWarnings(user)));
}
