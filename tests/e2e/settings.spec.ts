import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test("тема из настроек действует на всех страницах и после перезагрузки", async ({ page }) => {
  await loginAs(page, "viewer");
  await page.getByRole("link", { name: /Наблюдатель/ }).click();
  await expect(page.getByRole("heading", { name: "Настройки" })).toBeVisible();

  await page.getByRole("radio", { name: "Тёмная" }).check();
  await page.getByRole("link", { name: "Сводка" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
