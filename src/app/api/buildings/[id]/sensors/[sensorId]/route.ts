import { jsonError, withUser } from "@/core/server/http";
import { canAccessBuilding, getSensorSeries } from "@/mocks/db";
import { parseSeriesQuery } from "@/shared/lib/urlQuery";

export async function GET(
  request: Request,
  ctx: RouteContext<"/api/buildings/[id]/sensors/[sensorId]">,
) {
  const { id, sensorId } = await ctx.params;
  const query = parseSeriesQuery(new URL(request.url).searchParams);

  return withUser(request, "any", (user) => {
    if (!canAccessBuilding(user, id)) return jsonError(403, "Нет доступа к этому объекту");
    const series = getSensorSeries(id, sensorId, query);
    return series ? Response.json(series) : jsonError(404, "Датчик не найден");
  });
}
