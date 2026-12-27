import { expect, test } from "@playwright/test";
import { choose, loginAs } from "./helpers";

test("создание и чтение: объект подключается через мастер", async ({ page }) => {
  await loginAs(page, "engineer");
  await page.goto("/buildings/new");
  const next = page.getByRole("button", { name: "Далее" });

  await next.click();
  await expect(page.getByRole("alert").filter({ hasText: "Укажите название" })).toBeVisible();

  await page.getByLabel("Название объекта").fill("Лицей E2E");
  await page.getByLabel("Адрес").fill("Алматы, ул. Проверочная, 1");
  await choose(page, /Тип конструкции/, "Кирпичное");
  await page.getByLabel("Этажность").fill("4");
  await page.getByLabel("Год постройки").fill("2005");
  await page.getByLabel("Сейсмичность, баллов").fill("9");
  await next.click();

  await page.getByLabel("ID шлюза").fill("GW-E2E1");
  await page.getByLabel("Расположение").fill("Подвал");
  await choose(page, /^Шлюз/, "GW-E2E1");
  await page.getByLabel("Место установки").fill("Колонна");

  const serial = page.getByLabel("Серийный номер");
  await serial.fill("SQ-0001");
  await expect(page.getByText("Этот номер уже зарегистрирован")).toBeVisible();
  await expect(next).toBeDisabled();
  await serial.fill("SQ-77001");
  await expect(next).toBeEnabled();
  await next.click();

  await expect(page.getByRole("heading", { name: "Модель прогноза" })).toBeVisible();
  await next.click();
  await expect(page.getByRole("heading", { name: "Правила предупреждений" })).toBeVisible();
  await next.click();
  await page.getByRole("button", { name: "Подключить объект" }).click();

  await page.getByRole("link", { name: "Открыть карточку объекта" }).click();
  await expect(page.getByRole("heading", { name: "Лицей E2E" })).toBeVisible();
  await expect(page.getByText("Алматы, ул. Проверочная, 1")).toBeVisible();

  await page.goto("/buildings?q=Лицей");
  await expect(page.getByRole("link", { name: "Лицей E2E" })).toBeVisible();
});

test("обновление и закрытие предупреждения", async ({ page }) => {
  await loginAs(page, "engineer");
  const card = page.getByText("Новые предупреждения, ожидают").locator("..");
  const count = async () => Number(await card.locator("p").first().textContent());
  await expect(card).toBeVisible();
  const before = await count();

  await page.getByRole("link", { name: "Предупреждения" }).click();
  const row = page
    .getByRole("row")
    .filter({ has: page.getByRole("button", { name: "Подтвердить" }) })
    .first();
  const serial = (await row.textContent())!.match(/SQ-\d{4}/)![0];
  await row.getByRole("button", { name: "Подтвердить" }).click();

  const changed = page.getByRole("row").filter({ hasText: serial });
  await expect(changed).toContainText("Подтверждено");
  await page.getByRole("link", { name: "Сводка" }).click();
  await expect.poll(count).toBe(before - 1);

  await page.getByRole("link", { name: "Предупреждения" }).click();
  await changed.getByRole("button", { name: "Закрыть" }).click();
  await expect(changed).toContainText("Закрыто");

  await page.reload();
  await expect(changed).toContainText("Закрыто");
  await expect(changed.getByRole("button")).toHaveCount(0);
});
