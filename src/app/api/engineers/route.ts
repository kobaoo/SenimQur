import { withUser } from "@/core/server/http";
import { listEngineers } from "@/mocks/db";
import { REGISTRATION_ROLES } from "@/shared/config/roles";

export async function GET(request: Request) {
  return withUser(request, REGISTRATION_ROLES, (user) => Response.json(listEngineers(user)));
}
