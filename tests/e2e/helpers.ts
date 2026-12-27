import { expect, type Page } from "@playwright/test";
import { seedUsers } from "../../src/mocks/seed";

export type Account = "admin" | "engineer" | "viewer";

export async function fillLogin(page: Page, account: Account, password?: string) {
  const user = seedUsers.find(({ email }) => email === `${account}@senimqur.test`)!;
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Пароль").fill(password ?? user.password);
  await page.getByRole("button", { name: "Войти" }).click();
}

export async function loginAs(page: Page, account: Account) {
  await page.goto("/login");
  await fillLogin(page, account);
  await expect(page.getByRole("heading", { name: "Сводка" })).toBeVisible();
}

/** Выбор значения в списке MUI: это не <select>, поэтому selectOption не подходит. */
export async function choose(page: Page, field: string | RegExp, option: string) {
  await page.getByRole("combobox", { name: field }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}
