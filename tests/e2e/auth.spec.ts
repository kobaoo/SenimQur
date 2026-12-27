import { expect, test } from "@playwright/test";
import { fillLogin, loginAs } from "./helpers";

for (const [account, role] of [
  ["admin", "Администратор"],
  ["engineer", "Инженер"],
  ["viewer", "Наблюдатель"],
] as const) {
  test(`вход: ${account}`, async ({ page }) => {
    await loginAs(page, account);
    await expect(page.getByRole("banner")).toContainText(role);
  });
}

test("неверный пароль: вход запрещён", async ({ page }) => {
  await page.goto("/login");
  await fillLogin(page, "admin", "wrong");
  await expect(page.getByText("Неверный email или пароль")).toBeVisible();
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});

test("после входа открывается страница, которую запрашивали", async ({ page }) => {
  await page.goto("/buildings?sort=warnings");
  await expect(page).toHaveURL(/\/login\?next=/);
  await fillLogin(page, "engineer");
  await expect(page).toHaveURL("/buildings?sort=warnings");
});

test("сессия переживает перезагрузку, выход её завершает", async ({ page }) => {
  await loginAs(page, "engineer");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Сводка" })).toBeVisible();

  await page.getByRole("button", { name: "Выйти" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});
