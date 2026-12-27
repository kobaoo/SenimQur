import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

const MENU = {
  admin: ["Сводка", "Объекты", "Предупреждения", "Журнал", "Пользователи"],
  engineer: ["Сводка", "Объекты", "Предупреждения", "Журнал"],
  viewer: ["Сводка", "Объекты"],
};

for (const account of ["admin", "engineer", "viewer"] as const) {
  test(`меню: ${account}`, async ({ page }) => {
    await loginAs(page, account);
    const menu = page.getByRole("navigation", { name: "Основная навигация" });
    await expect(menu.getByRole("link")).toHaveText(MENU[account]);
  });
}

for (const [account, path] of [
  ["viewer", "/admin/users"],
  ["viewer", "/warnings"],
  ["viewer", "/buildings/new"],
  ["engineer", "/admin/users"],
] as const) {
  test(`403: ${account} открывает ${path}`, async ({ page }) => {
    await loginAs(page, account);
    const response = await page.goto(path);
    expect(response?.status()).toBe(403);
    await expect(page.getByText("403. Недостаточно прав")).toBeVisible();
  });
}

test("администратор открывает список пользователей", async ({ page }) => {
  await loginAs(page, "admin");
  await page.getByRole("link", { name: "Пользователи" }).click();
  await expect(page.getByRole("row", { name: /viewer@senimqur\.test/ })).toBeVisible();
});

test("инженер не видит чужой объект даже по прямой ссылке", async ({ page }) => {
  await loginAs(page, "engineer");
  await page.goto("/buildings/b3");
  await expect(page.getByText("Нет доступа к этому объекту")).toBeVisible();
});

test("API проверяет права сам, без участия интерфейса", async ({ page }) => {
  expect((await page.request.get("/api/buildings")).status()).toBe(401);
  await loginAs(page, "viewer");
  const statusOf = (path: string, method = "GET") =>
    page.evaluate(([url, m]) => fetch(url, { method: m }).then((r) => r.status), [path, method]);
  expect(await statusOf("/api/buildings")).toBe(200);
  expect(await statusOf("/api/users")).toBe(403);
  expect(await statusOf("/api/warnings/w1", "PATCH")).toBe(403);
  expect(await statusOf("/api/buildings", "POST")).toBe(403);
});
