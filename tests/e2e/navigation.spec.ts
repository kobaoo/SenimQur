import { expect, test } from "@playwright/test";
import { choose, loginAs } from "./helpers";

test("сводка → объекты → карточка → датчик", async ({ page }) => {
  await loginAs(page, "engineer");
  await page.getByRole("link", { name: "Объекты" }).click();
  await page.getByRole("link", { name: "Школа №101" }).click();
  await expect(page.getByRole("heading", { name: "Школа №101" })).toBeVisible();

  await page.getByRole("link", { name: "Датчики" }).click();
  await page.getByRole("table", { name: "Датчики объекта" }).getByRole("link").first().click();
  await expect(page).toHaveURL(/\/buildings\/b2\/sensors\/s\d+$/);
  await expect(page.locator(".recharts-line-curve").first()).toBeVisible();
});

test("фильтр хранится в адресе: перезагрузка и «Назад»", async ({ page }) => {
  await loginAs(page, "admin");
  await page.goto("/buildings");
  const rows = page.getByRole("table", { name: "Список объектов" }).locator("tbody tr");
  await expect(rows.first()).toBeVisible();
  const total = await rows.count();

  await choose(page, "Категория", "Аварийное");
  await expect(page).toHaveURL("/buildings?condition=emergency");
  await expect.poll(() => rows.count()).toBeLessThan(total);
  await expect(rows.first()).toContainText("Аварийное");

  await page.reload();
  await expect(page.getByRole("combobox", { name: "Категория" })).toHaveText("Аварийное");

  await page.goBack();
  await expect(page).toHaveURL("/buildings");
  await expect(rows).toHaveCount(total);
});

test("журнал: в DOM только видимые строки, поиск сужает список", async ({ page }) => {
  await loginAs(page, "engineer");
  await page.getByRole("link", { name: "Журнал" }).click();
  const table = page.getByRole("table", { name: "Журнал показаний" });
  await expect(table).toHaveAttribute("aria-rowcount", "10000");
  expect(await table.getByRole("row").count()).toBeLessThan(50);

  await page.getByLabel("Поиск по серийному номеру или объекту").fill("SQ-0001");
  await expect(table).not.toHaveAttribute("aria-rowcount", "10000");
  await expect(table.getByRole("row").nth(1)).toContainText("SQ-0001");
});
