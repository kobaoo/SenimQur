import type { Role, User } from "@/shared/types";
import { getSessionUser } from "./session";

export function jsonError(status: number, message: string): Response {
  return Response.json({ message }, { status });
}

/** Имитация сети 150–500 мс: без неё состояние loading было бы не увидеть. */
export function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 150 + Math.random() * 350));
}

/**
 * Общая обвязка защищённых эндпоинтов: задержка → демо-ошибка → 401 → 403 → обработчик.
 * Проверка идёт на сервере, потому что клиентскую защиту можно обойти обычным curl.
 */
export async function withUser(
  request: Request,
  roles: Role[] | "any",
  handler: (user: User) => Response | Promise<Response>,
): Promise<Response> {
  await simulateLatency();

  if (new URL(request.url).searchParams.get("fail") === "1") {
    return jsonError(500, "Демонстрационная ошибка сервера");
  }
  const user = await getSessionUser();
  if (!user) return jsonError(401, "Требуется вход в систему");
  if (roles !== "any" && !roles.includes(user.role)) {
    return jsonError(403, "Недостаточно прав");
  }
  return handler(user);
}
