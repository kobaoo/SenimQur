import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { ReadingsLogContainer } from "@/features/readings";
import { SensorSeriesContainer } from "@/features/sensors";
import { UserListContainer } from "@/features/users";
import { currentUrl, setUrl } from "../helpers/navigation";
import { renderWithStore } from "../helpers/render";
import { admin, crackSeries, engineer } from "../msw/data";
import { apiError } from "../msw/handlers";
import { server } from "../msw/server";

describe("Журнал показаний", () => {
  async function openLog() {
    const view = renderWithStore(<ReadingsLogContainer rows={100} />, { user: engineer });
    const table = await screen.findByRole("table", { name: "Журнал показаний" });
    return { ...view, table };
  }
  const metric = (label: string) => screen.getByText(label, { selector: "span" }).parentElement!;

  test("показывает строки и сводку", async () => {
    const { table } = await openLog();
    expect(table).toHaveAttribute("aria-rowcount", "3");
    expect(metric("Вне интервала")).toHaveTextContent("1");
    expect(metric("Покрытие интервала")).toHaveTextContent("50.0 %");
  });

  test("фильтры сужают таблицу", async () => {
    const { actor, table } = await openLog();
    await actor.click(screen.getByRole("checkbox", { name: "Только вне интервала" }));
    expect(table).toHaveAttribute("aria-rowcount", "1");
    await actor.click(screen.getByRole("checkbox", { name: "Только вне интервала" }));

    await actor.click(screen.getByRole("combobox", { name: "Качество" }));
    await actor.click(await screen.findByRole("option", { name: "Пропуск" }));
    expect(table).toHaveAttribute("aria-rowcount", "1");

    await actor.click(screen.getByRole("combobox", { name: "Тип датчика" }));
    await actor.click(await screen.findByRole("option", { name: "Тензодатчик" }));
    expect(screen.getByText("Под фильтры не подходит ни одно показание")).toBeInTheDocument();
  });

  test("поиск срабатывает после паузы", async () => {
    const { actor, table } = await openLog();
    await actor.type(screen.getByLabelText(/Поиск по серийному номеру/), "0002");
    await waitFor(() => expect(table).toHaveAttribute("aria-rowcount", "1"));
  });

  test("повторный клик по заголовку меняет направление сортировки", async () => {
    const { actor } = await openLog();
    const header = () => screen.getByRole("columnheader", { name: "Значение" });
    await actor.click(within(header()).getByRole("button"));
    expect(header()).toHaveAttribute("aria-sort", "descending");
    await actor.click(within(header()).getByRole("button"));
    expect(header()).toHaveAttribute("aria-sort", "ascending");
  });

  test("клик по строке открывает график, повторный — закрывает", async () => {
    const { actor } = await openLog();
    const row = () => screen.getByRole("row", { name: /SQ-0002/ });
    await actor.click(row());
    expect(await screen.findByText("Датчик SQ-0002: измерение и прогноз")).toBeInTheDocument();
    expect(row()).toHaveAttribute("aria-selected", "true");

    row().focus();
    await actor.keyboard("{Enter}");
    expect(screen.getByText(/Нажмите на строку/)).toBeInTheDocument();
  });

  test("ошибка загрузки", async () => {
    server.use(http.get("/api/readings", () => apiError(500, "Журнал недоступен")));
    renderWithStore(<ReadingsLogContainer rows={100} />, { user: engineer });
    expect(await screen.findByText("Журнал недоступен")).toBeInTheDocument();
  });
});

describe("График датчика", () => {
  beforeEach(() => setUrl("/buildings/b1/sensors/s1"));
  const page = <SensorSeriesContainer buildingId="b1" sensorId="s1" />;

  test("показывает график, период и уровень хранятся в адресе", async () => {
    const { actor } = renderWithStore(page, { user: engineer });
    expect(await screen.findByText("SQ-0001 — Трещиномер, мм")).toBeInTheDocument();

    await actor.click(screen.getByRole("combobox", { name: "Период, дней" }));
    await actor.click(await screen.findByRole("option", { name: "30" }));
    await actor.click(screen.getByRole("combobox", { name: "Интервал предсказания" }));
    await actor.click(await screen.findByRole("option", { name: "90 %" }));
    expect(currentUrl()).toBe("/buildings/b1/sensors/s1?days=30&level=90");
    expect(await screen.findByText("SQ-0001 — Трещиномер, мм")).toBeInTheDocument();
  });

  test("у нового датчика ещё нет показаний", async () => {
    server.use(
      http.get("/api/buildings/:id/sensors/:sensorId", () =>
        HttpResponse.json({ ...crackSeries, points: [] }),
      ),
    );
    renderWithStore(page, { user: engineer });
    expect(await screen.findByText(/показаний от него ещё не было/)).toBeInTheDocument();
  });

  test("датчик не найден", async () => {
    server.use(
      http.get("/api/buildings/:id/sensors/:sensorId", () => apiError(404, "Датчик не найден")),
    );
    renderWithStore(page, { user: engineer });
    expect(await screen.findByText("Датчик не найден")).toBeInTheDocument();
  });
});

describe("Пользователи", () => {
  test("у администратора доступны все объекты, у остальных — число", async () => {
    renderWithStore(<UserListContainer />, { user: admin });
    expect(await screen.findByRole("row", { name: /admin@test/ })).toHaveTextContent("Все");
    expect(screen.getByRole("row", { name: /engineer@test/ })).toHaveTextContent("2");
  });

  test("нет прав", async () => {
    server.use(http.get("/api/users", () => apiError(403, "Недостаточно прав")));
    renderWithStore(<UserListContainer />, { user: engineer });
    expect(await screen.findByText("Недостаточно прав")).toBeInTheDocument();
  });
});
