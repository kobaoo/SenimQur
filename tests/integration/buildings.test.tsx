import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import {
  BuildingLayoutContainer,
  BuildingListContainer,
  BuildingOverviewContainer,
  BuildingSensorsContainer,
  ConditionSummaryContainer,
} from "@/features/buildings";
import { currentUrl, setUrl } from "../helpers/navigation";
import { renderWithStore } from "../helpers/render";
import { engineer } from "../msw/data";
import { apiError } from "../msw/handlers";
import { server } from "../msw/server";

const table = () => screen.findByRole("table", { name: "Список объектов" });

describe("Список объектов", () => {
  beforeEach(() => setUrl("/buildings"));

  test("загрузка, затем таблица", async () => {
    renderWithStore(<BuildingListContainer />, { user: engineer });
    expect(screen.getByRole("status", { name: "Загрузка" })).toBeInTheDocument();
    expect(await table()).toHaveTextContent("Поликлиника");
  });

  test("ошибка и повтор", async () => {
    server.use(http.get("/api/buildings", () => apiError(500, "Сбой базы"), { once: true }));
    const { actor } = renderWithStore(<BuildingListContainer />, { user: engineer });
    expect(await screen.findByText("Сбой базы")).toBeInTheDocument();
    await actor.click(screen.getByRole("button", { name: "Повторить" }));
    expect(await table()).toBeInTheDocument();
  });

  test("пустой список", async () => {
    server.use(http.get("/api/buildings", () => HttpResponse.json([])));
    renderWithStore(<BuildingListContainer />, { user: engineer });
    expect(await screen.findByText("Объекты не найдены")).toBeInTheDocument();
  });

  test("фильтр из адреса применяется сразу", async () => {
    setUrl("/buildings?condition=normal");
    renderWithStore(<BuildingListContainer />, { user: engineer });
    expect(await table()).toHaveTextContent("Поликлиника");
    expect(screen.queryByText("Школа")).not.toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Категория" })).toHaveTextContent("Нормативное");
  });

  test("категория и сортировка записываются в адрес и убираются из него", async () => {
    const { actor } = renderWithStore(<BuildingListContainer />, { user: engineer });
    const choose = async (field: string, option: string) => {
      await actor.click(screen.getByRole("combobox", { name: field }));
      await actor.click(await screen.findByRole("option", { name: option }));
    };
    await choose("Категория", "Аварийное");
    await choose("Сортировка", "По предупреждениям");
    expect(currentUrl()).toBe("/buildings?condition=emergency&sort=warnings");
    await waitFor(() => expect(screen.queryByText("Поликлиника")).not.toBeInTheDocument());

    await choose("Категория", "Все категории");
    await choose("Сортировка", "По названию");
    expect(currentUrl()).toBe("/buildings");
  });

  test("поиск попадает в адрес после паузы", async () => {
    const { actor } = renderWithStore(<BuildingListContainer />, { user: engineer });
    await actor.type(screen.getByLabelText("Поиск по названию или адресу"), "шко");
    expect(currentUrl()).toBe("/buildings");
    await waitFor(() => expect(currentUrl()).toContain("?q="));
    await waitFor(() => expect(screen.queryByText("Поликлиника")).not.toBeInTheDocument());
    expect(await screen.findByText("Школа")).toBeInTheDocument();
  });
});

describe("Карточка объекта", () => {
  const page = (id: string) => (
    <BuildingLayoutContainer buildingId={id}>
      <BuildingOverviewContainer />
      <BuildingSensorsContainer />
    </BuildingLayoutContainer>
  );

  test("вкладки читают один загруженный объект", async () => {
    renderWithStore(page("b1"), { user: engineer });
    expect(await screen.findByRole("heading", { name: "Школа" })).toBeInTheDocument();
    expect(screen.getByText("Алматы, ул. Учебная, 5")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "SQ-0001" })).toHaveAttribute(
      "href",
      "/buildings/b1/sensors/s1",
    );
  });

  test("чужой объект: 403 вместо данных", async () => {
    renderWithStore(page("b3"), { user: engineer });
    expect(await screen.findByText("Нет доступа к этому объекту")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  test("при переходе к другому объекту старый не показывается", async () => {
    const { rerender } = renderWithStore(page("b1"), { user: engineer });
    await screen.findByRole("heading", { name: "Школа" });
    rerender(page("b3"));
    expect(screen.queryByRole("heading", { name: "Школа" })).not.toBeInTheDocument();
  });
});

test("сводка показывает ошибку загрузки", async () => {
  server.use(http.get("/api/buildings", () => apiError(500, "Сбой базы")));
  renderWithStore(<ConditionSummaryContainer />, { user: engineer });
  expect(await screen.findByText("Сбой базы")).toBeInTheDocument();
});
