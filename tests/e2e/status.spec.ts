import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test.describe("без JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("содержимое уже есть в HTML с сервера", async ({ page }) => {
    await page.goto("/status/b2");
    await expect(page.getByRole("heading", { name: "Школа №101" })).toBeVisible();
    await expect(page.getByText("Измерения в пределах прогноза, 7 дней")).toBeVisible();
    await expect(page).toHaveTitle("Школа №101 · SenimQur");
  });
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`гидратация без ошибок, системная тема: ${colorScheme}`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    await page.emulateMedia({ colorScheme });
    await page.goto("/status/b2");
    await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);

    // Кнопка сработает, только если React подключился к готовому HTML.
    const other = colorScheme === "light" ? "dark" : "light";
    await page.getByRole("button", { name: /Включить .* тему/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", other);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", other);
    expect(problems).toEqual([]);
  });
}

test("неизвестный объект: 404", async ({ page }) => {
  expect((await page.goto("/status/unknown"))?.status()).toBe(404);
});

test("ISR: после закрытия предупреждений готовая страница обновляется", async ({ page }) => {
  await page.goto("/status/b7");
  await expect(page.getByText("Ограниченно работоспособное").first()).toBeVisible();

  await loginAs(page, "engineer");
  await page.goto("/buildings/b7/warnings");
  for (const action of ["Подтвердить", "Закрыть"]) {
    const buttons = page.getByRole("button", { name: action });
    await expect(buttons.first()).toBeVisible();
    for (let left = await buttons.count(); left > 0; left--) {
      await buttons.first().click();
      await expect(buttons).toHaveCount(left - 1);
    }
  }

  await page.goto("/status/b7");
  await expect(page.getByText("Нормативное").first()).toBeVisible();
  await expect(page.getByText("Ограниченно работоспособное")).toHaveCount(0);
});

test("robots.txt открыт без входа и разрешает только публичные страницы", async ({ request }) => {
  const body = await (await request.get("/robots.txt")).text();
  expect(body).toContain("Allow: /status/");
  expect(body).toContain("Disallow: /");
});
