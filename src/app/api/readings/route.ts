import { withUser } from "@/core/server/http";
import { listReadingLog } from "@/mocks/db";
import { READINGS_ROLES } from "@/shared/config/roles";
import { normalizeRowCount } from "@/shared/lib/readingsAnalysis";

export async function GET(request: Request) {
  const rows = normalizeRowCount(new URL(request.url).searchParams.get("rows"));
  return withUser(request, READINGS_ROLES, (user) => Response.json(listReadingLog(user, rows)));
}
