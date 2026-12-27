/** @jest-environment node */
import { NextRequest } from "next/server";
import { withUser } from "@/core/server/http";
import { createSession, deleteSession, getSessionUser } from "@/core/server/session";
import { proxy } from "@/proxy";

const cookieJar = new Map<string, string>();
jest.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (cookieJar.has(name) ? { value: cookieJar.get(name) } : undefined),
    set: (name: string, value: string) => cookieJar.set(name, value),
    delete: (name: string) => cookieJar.delete(name),
  }),
}));

const COOKIE = "senimqur_session";
beforeEach(() => cookieJar.clear());
afterEach(() => jest.restoreAllMocks());

describe("сессия", () => {
  test("после входа возвращает пользователя без пароля", async () => {
    await createSession("u1");
    const user = await getSessionUser();
    expect(user).toMatchObject({ id: "u1", role: "admin" });
    expect(user).not.toHaveProperty("password");
  });

  test("после выхода пользователя нет", async () => {
    await createSession("u1");
    await deleteSession();
    expect(await getSessionUser()).toBeNull();
  });

  test("подмена id в cookie не проходит", async () => {
    await createSession("u3");
    cookieJar.set(COOKIE, cookieJar.get(COOKIE)!.replace("u3", "u1"));
    expect(await getSessionUser()).toBeNull();
  });

  test.each(["мусор", "u1.9999999999999"])("неверная cookie «%s»", async (value) => {
    cookieJar.set(COOKIE, value);
    expect(await getSessionUser()).toBeNull();
  });

  test("истёкшая сессия не действует", async () => {
    await createSession("u1");
    jest.spyOn(Date, "now").mockReturnValue(Date.now() + 9 * 60 * 60 * 1000);
    expect(await getSessionUser()).toBeNull();
  });

  test("пользователь удалён из системы", async () => {
    await createSession("u999");
    expect(await getSessionUser()).toBeNull();
  });
});

describe("withUser", () => {
  const call = (roles: Parameters<typeof withUser>[1], search = "") =>
    withUser(new Request(`http://localhost/api/test${search}`), roles, (user) =>
      Response.json({ id: user.id }),
    );

  test("401 без сессии", async () => {
    expect((await call("any")).status).toBe(401);
  });
  test("403 для чужой роли", async () => {
    await createSession("u3");
    expect((await call(["admin"])).status).toBe(403);
  });
  test("200 для подходящей роли и для any", async () => {
    await createSession("u1");
    expect(await (await call(["admin"])).json()).toEqual({ id: "u1" });
    expect((await call("any")).status).toBe(200);
  });
  test("500 по параметру ?fail=1", async () => {
    expect((await call("any", "?fail=1")).status).toBe(500);
  });
});

describe("proxy", () => {
  const open = (path: string) => proxy(new NextRequest(`http://localhost${path}`));

  test("без сессии — на вход с адресом возврата", async () => {
    const response = await open("/buildings?sort=warnings");
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/login?next=%2Fbuildings%3Fsort%3Dwarnings",
    );
  });
  test("не хватает роли — 403", async () => {
    await createSession("u3");
    expect((await open("/admin/users")).status).toBe(403);
  });
  test("доступ есть — страница открывается", async () => {
    await createSession("u1");
    expect((await open("/admin/users")).status).toBe(200);
  });
});
