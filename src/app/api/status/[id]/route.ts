import { jsonError, simulateLatency } from "@/core/server/http";
import { getBuildingStatus } from "@/mocks/db";

export async function GET(_: Request, ctx: RouteContext<"/api/status/[id]">) {
  const { id } = await ctx.params;
  await simulateLatency();
  const status = getBuildingStatus(id);
  return status ? Response.json(status) : jsonError(404, "Объект не найден");
}
