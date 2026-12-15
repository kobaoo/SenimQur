import { withUser } from "@/core/server/http";
import { listBuildings } from "@/mocks/db";

export async function GET(request: Request) {
  return withUser(request, "any", (user) => Response.json(listBuildings(user)));
}
