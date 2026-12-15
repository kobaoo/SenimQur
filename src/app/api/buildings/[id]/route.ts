import { jsonError, withUser } from "@/core/server/http";
import { canAccessBuilding, getBuildingDetails } from "@/mocks/db";

export async function GET(request: Request, ctx: RouteContext<"/api/buildings/[id]">) {
  const { id } = await ctx.params;
  return withUser(request, "any", (user) => {
    const building = getBuildingDetails(id);
    if (!building) return jsonError(404, "Объект не найден");
    if (!canAccessBuilding(user, id)) return jsonError(403, "Нет доступа к этому объекту");
    return Response.json(building);
  });
}
