import { revalidatePath } from "next/cache";
import { jsonError, withUser } from "@/core/server/http";
import { canAccessBuilding, changeWarning, findWarning } from "@/mocks/db";
import { WARNING_ROLES } from "@/shared/config/roles";

export async function PATCH(request: Request, ctx: RouteContext<"/api/warnings/[id]">) {
  const { id } = await ctx.params;
  return withUser(request, WARNING_ROLES, async (user) => {
    const body = await request.json().catch(() => null);
    if (body?.action !== "acknowledge" && body?.action !== "close") {
      return jsonError(400, "Неизвестное действие");
    }

    const warning = findWarning(id);
    if (!warning) return jsonError(404, "Предупреждение не найдено");
    if (!canAccessBuilding(user, warning.buildingId)) {
      return jsonError(403, "Нет доступа к этому объекту");
    }

    const result = changeWarning(warning, body.action, user);
    // 409: например, предупреждение уже подтвердили в другой вкладке.
    if (!result) return jsonError(409, "Действие недоступно в текущем статусе");
    // Публичная страница показывает новое состояние сразу, а не через минуту.
    revalidatePath(`/status/${warning.buildingId}`);
    return Response.json(result);
  });
}
