import { withUser } from "@/core/server/http";
import { listBuildings } from "@/mocks/db";
import { parseBuildingQuery } from "@/shared/lib/urlQuery";

export async function GET(request: Request) {
  const query = parseBuildingQuery(new URL(request.url).searchParams);
  return withUser(request, "any", (user) => Response.json(listBuildings(user, query)));
}
