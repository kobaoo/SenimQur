import { jsonError, simulateLatency, withUser } from "@/core/server/http";
import { isIdentifierTaken } from "@/mocks/db";
import { REGISTRATION_ROLES } from "@/shared/config/roles";
import { identifierSchemas } from "@/shared/schemas/registration";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const field = params.get("field");

  return withUser(request, REGISTRATION_ROLES, async () => {
    if (field !== "gatewayId" && field !== "serial") return jsonError(400, "Неизвестное поле");

    const parsed = identifierSchemas[field].safeParse(params.get("value") ?? "");
    if (!parsed.success) return jsonError(400, parsed.error.issues[0].message);

    await simulateLatency();
    // Номера на 503 всегда отвечают ошибкой: так состояние error можно показать на защите.
    if (parsed.data.endsWith("503")) return jsonError(503, "Сервис проверки недоступен");
    return Response.json({ available: !isIdentifierTaken(field, parsed.data) });
  });
}
