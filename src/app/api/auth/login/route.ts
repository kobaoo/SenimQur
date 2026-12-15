import { jsonError, simulateLatency } from "@/core/server/http";
import { createSession, toPublicUser } from "@/core/server/session";
import { seedUsers } from "@/mocks/seed";

export async function POST(request: Request) {
  await simulateLatency();
  const body = await request.json().catch(() => null);
  const user = seedUsers.find((u) => u.email === body?.email && u.password === body?.password);

  // Одно сообщение на оба случая: не подсказываем, существует ли такой email.
  if (!user) return jsonError(401, "Неверный email или пароль");

  await createSession(user.id);
  return Response.json(toPublicUser(user));
}
