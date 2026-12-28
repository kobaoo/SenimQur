import { screen, waitFor, within } from "@testing-library/react";
import { http } from "msw";
import { AppShell } from "@/core/layout/AppShell";
import { ThemeModeProvider } from "@/core/theme/ThemeModeProvider";
import { AuthGate, LoginContainer, ProfileContainer, RequireRole } from "@/features/auth";
import type { Role } from "@/shared/types";
import { currentUrl } from "../helpers/navigation";
import { renderWithStore } from "../helpers/render";
import { admin, engineer, PASSWORD, viewer } from "../msw/data";
import { apiError } from "../msw/handlers";
import { server } from "../msw/server";

const USERS = { admin, engineer, viewer };

describe("Вход", () => {
  async function submit(password: string) {
    const { actor } = renderWithStore(<LoginContainer />);
    await actor.type(screen.getByLabelText(/Email/), viewer.email);
    await actor.type(screen.getByLabelText(/Пароль/), password);
    await actor.click(screen.getByRole("button", { name: "Войти" }));
  }

  test("верный пароль ведёт на сводку", async () => {
    await submit(PASSWORD);
    await waitFor(() => expect(currentUrl()).toBe("/dashboard"));
  });

  test("неверный пароль: сообщение, форма снова доступна", async () => {
    await submit("wrong");
    expect(await screen.findByText("Неверный email или пароль")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Войти" })).toBeEnabled();
    expect(currentUrl()).toBe("/");
  });
});

describe("AuthGate", () => {
  const page = <AuthGate>Закрытая страница</AuthGate>;

  test("пускает после проверки сессии", async () => {
    renderWithStore(page);
    expect(screen.queryByText("Закрытая страница")).not.toBeInTheDocument();
    expect(await screen.findByText("Закрытая страница")).toBeInTheDocument();
  });

  test("без сессии отправляет на вход", async () => {
    server.use(http.get("/api/auth/me", () => apiError(401, "Требуется вход")));
    renderWithStore(page);
    await waitFor(() => expect(currentUrl()).toBe("/login"));
    expect(screen.queryByText("Закрытая страница")).not.toBeInTheDocument();
  });

  test("сбой сервера — не выход: показана ошибка с повтором", async () => {
    server.use(http.get("/api/auth/me", () => apiError(500, "Сбой"), { once: true }));
    const { actor } = renderWithStore(page);
    expect(await screen.findByText("Сбой")).toBeInTheDocument();
    await actor.click(screen.getByRole("button", { name: "Повторить" }));
    expect(await screen.findByText("Закрытая страница")).toBeInTheDocument();
  });
});

describe("RequireRole", () => {
  test.each<[Role, boolean]>([
    ["admin", true],
    ["engineer", true],
    ["viewer", false],
  ])("%s видит раздел предупреждений: %s", (role, allowed) => {
    renderWithStore(
      <RequireRole roles={["admin", "engineer"]} fallback="Нет прав">
        Раздел
      </RequireRole>,
      { user: USERS[role] },
    );
    expect(screen.getByText(allowed ? "Раздел" : "Нет прав")).toBeInTheDocument();
  });

  test("без входа и без fallback не показывает ничего", () => {
    const { container } = renderWithStore(<RequireRole roles={["admin"]}>Раздел</RequireRole>);
    expect(container).toBeEmptyDOMElement();
  });
});

test("профиль показывает имя, email и роль", () => {
  renderWithStore(<ProfileContainer />, { user: viewer });
  expect(screen.getByRole("heading", { name: viewer.name })).toBeInTheDocument();
  expect(screen.getByText(viewer.email)).toBeInTheDocument();
  expect(screen.getByText("Наблюдатель", { selector: "p" })).toBeInTheDocument();
});

describe("Меню", () => {
  const shell = (
    <ThemeModeProvider>
      <AppShell>Содержимое</AppShell>
    </ThemeModeProvider>
  );

  test.each<[Role, string[]]>([
    ["admin", ["Сводка", "Объекты", "Предупреждения", "Журнал", "Пользователи"]],
    ["engineer", ["Сводка", "Объекты", "Предупреждения", "Журнал"]],
    ["viewer", ["Сводка", "Объекты"]],
  ])("%s", (role, items) => {
    renderWithStore(shell, { user: USERS[role] });
    const menu = screen.getByRole("navigation", { name: "Основная навигация" });
    expect(within(menu).getAllByRole("link").map((link) => link.textContent)).toEqual(items);
  });

  test("выход очищает пользователя", async () => {
    const { actor, store } = renderWithStore(shell, { user: viewer });
    await actor.click(screen.getByRole("button", { name: "Выйти" }));
    await waitFor(() => expect(store.getState().auth.status).toBe("anonymous"));
    expect(screen.queryByRole("button", { name: "Выйти" })).not.toBeInTheDocument();
  });

  test("если выход не удался, пользователь остаётся", async () => {
    server.use(http.post("/api/auth/logout", () => apiError(500, "Сбой")));
    const { actor, store } = renderWithStore(shell, { user: viewer });
    await actor.click(screen.getByRole("button", { name: "Выйти" }));
    expect(store.getState().auth.user).toEqual(viewer);
  });
});
