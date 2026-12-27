import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { ConditionSummaryContainer } from "@/features/buildings";
import { NewWarningsContainer, WarningListContainer } from "@/features/warnings";
import { renderWithStore } from "../helpers/render";
import { engineer } from "../msw/data";
import { apiError } from "../msw/handlers";
import { server } from "../msw/server";

const rowOf = (serial: string) => screen.getByText(new RegExp(serial)).closest("tr")!;

describe("Предупреждения", () => {
  test("загрузка сменяется списком", async () => {
    renderWithStore(<WarningListContainer />, { user: engineer });

    expect(screen.getByRole("status", { name: "Загрузка" })).toBeInTheDocument();
    expect(await screen.findByRole("table", { name: "Предупреждения" })).toBeInTheDocument();
    expect(screen.queryByRole("status", { name: "Загрузка" })).not.toBeInTheDocument();
    expect(rowOf("SQ-0001")).toHaveTextContent("Новое");
  });

  test("пустой список", async () => {
    server.use(http.get("/api/warnings", () => HttpResponse.json([])));
    renderWithStore(<WarningListContainer />, { user: engineer });
    expect(await screen.findByText("Предупреждений нет")).toBeInTheDocument();
  });

  test("ошибка сервера, затем успешный повтор", async () => {
    server.use(
      http.get("/api/warnings", () => apiError(500, "Сервер не отвечает"), { once: true }),
    );
    const { actor } = renderWithStore(<WarningListContainer />, { user: engineer });

    expect(await screen.findByText("Сервер не отвечает")).toBeInTheDocument();
    await actor.click(screen.getByRole("button", { name: "Повторить" }));
    expect(await screen.findByRole("table", { name: "Предупреждения" })).toBeInTheDocument();
  });

  test("обрыв сети показывает понятное сообщение", async () => {
    server.use(http.get("/api/warnings", () => HttpResponse.error()));
    renderWithStore(<WarningListContainer />, { user: engineer });
    expect(await screen.findByText(/Нет связи с сервером/)).toBeInTheDocument();
  });

  test("на странице объекта видны только его предупреждения", async () => {
    renderWithStore(<WarningListContainer buildingId="b2" />, { user: engineer });
    expect(await screen.findByText(/SQ-0002/)).toBeInTheDocument();
    expect(screen.queryByText(/SQ-0001/)).not.toBeInTheDocument();
  });

  test("подтверждение и закрытие меняют строку и сводку другой фичи", async () => {
    const { actor } = renderWithStore(
      <>
        <ConditionSummaryContainer />
        <NewWarningsContainer />
        <WarningListContainer />
      </>,
      { user: engineer },
    );
    const card = (text: string) => screen.getByText(text).closest(".MuiPaper-root")!;

    await screen.findByRole("table", { name: "Предупреждения" });
    await screen.findByText("Аварийное", { selector: ".MuiPaper-root > div > span" });
    expect(card("Новые предупреждения, ожидают подтверждения")).toHaveTextContent(/^1/);

    await actor.click(screen.getByRole("button", { name: "Подтвердить" }));
    expect(await within(rowOf("SQ-0001")).findByText("Подтверждено")).toBeInTheDocument();
    expect(card("Новые предупреждения, ожидают подтверждения")).toHaveTextContent(/^0/);

    await actor.click(within(rowOf("SQ-0001")).getByRole("button", { name: "Закрыть" }));
    expect(await within(rowOf("SQ-0001")).findByText("Закрыто")).toBeInTheDocument();
    expect(card("Нормативное")).toHaveTextContent(/^2/);
  });

  test("ошибка действия не убирает список", async () => {
    server.use(
      http.patch("/api/warnings/:id", () =>
        apiError(409, "Действие недоступно в текущем статусе"),
      ),
    );
    const { actor } = renderWithStore(<WarningListContainer />, { user: engineer });

    await actor.click(await screen.findByRole("button", { name: "Подтвердить" }));
    expect(await screen.findByText("Действие недоступно в текущем статусе")).toBeInTheDocument();
    expect(rowOf("SQ-0001")).toHaveTextContent("Новое");
    expect(screen.getByRole("button", { name: "Подтвердить" })).toBeEnabled();
  });
});
