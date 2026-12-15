import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { seedUsers } from "@/mocks/seed";
import type { User } from "@/shared/types";

const COOKIE_NAME = "senimqur_session";
const MAX_AGE_SEC = 8 * 60 * 60;
// Запасной ключ годится только для локального демо; при деплое задаётся SESSION_SECRET.
const SECRET = process.env.SESSION_SECRET ?? "local-demo-secret";

function sign(payload: string): string {
  return createHmac("sha256", SECRET).update(payload).digest("hex");
}

/** Cookie = «id.срок.подпись». Без подписи любой мог бы вписать туда id администратора. */
export async function createSession(userId: string): Promise<void> {
  const payload = `${userId}.${Date.now() + MAX_AGE_SEC * 1000}`;
  const store = await cookies();
  store.set(COOKIE_NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true, // скрипты на странице не могут прочитать cookie
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE_SEC,
    path: "/",
  });
}

export async function deleteSession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}

export async function getSessionUser(): Promise<User | null> {
  const raw = (await cookies()).get(COOKIE_NAME)?.value;
  if (!raw) return null;

  const [userId, expires, signature = ""] = raw.split(".");
  const expected = Buffer.from(sign(`${userId}.${expires}`));
  const actual = Buffer.from(signature);
  // timingSafeEqual требует одинаковую длину, поэтому сначала сравниваем её.
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  if (Number(expires) < Date.now()) return null;

  const user = seedUsers.find((u) => u.id === userId);
  return user ? toPublicUser(user) : null;
}

/** Явно перечисляем поля, чтобы пароль не мог попасть в ответ API. */
export function toPublicUser(user: User): User {
  const { id, name, email, role, buildingIds } = user;
  return { id, name, email, role, buildingIds };
}
