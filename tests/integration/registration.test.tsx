import { screen, waitFor } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { delay, http } from "msw";
import { RegistrationWizardContainer } from "@/features/registration";
import { saveDraft } from "@/features/registration/lib/draft";
import type { RegistrationValues } from "@/shared/schemas/registration";
import { validRegistration } from "../helpers/registration";
import { renderWithStore } from "../helpers/render";
import { engineer } from "../msw/data";
import { apiError } from "../msw/handlers";
import { server } from "../msw/server";

/** Открывает мастер; draft — уже введённые данные, чтобы не печатать их в каждом тесте. */
async function openWizard(draft?: RegistrationValues) {
  if (draft) saveDraft(engineer.id, draft);
  const view = renderWithStore(<RegistrationWizardContainer />, { user: engineer });
  await screen.findByRole("heading", { name: "Объект" });
  return view;
}

const next = () => screen.getByRole("button", { name: "Далее" });
const field = (name: string | RegExp) => screen.getByRole("textbox", { name });
const number = (name: RegExp) => screen.getByRole("spinbutton", { name });

async function goTo(actor: UserEvent, ...headings: string[]) {
  for (const heading of headings) {
    await waitFor(() => expect(next()).toBeEnabled());
    await actor.click(next());
    await screen.findByRole("heading", { name: heading, level: 2 });
  }
}

const TO_REVIEW = ["Шлюзы и датчики", "Модель прогноза", "Правила предупреждений", "Проверка"];

describe("Синхронная валидация", () => {
  test("пустой шаг: ошибки у полей, фокус на первом, перехода нет", async () => {
    const { actor } = await openWizard();
    await actor.click(next());

    expect(await screen.findByText("Укажите название объекта")).toHaveAttribute("role", "alert");
    expect(screen.getAllByRole("alert")).toHaveLength(6);
    expect(field(/Название объекта/)).toBeInvalid();
    expect(field(/Название объекта/)).toHaveFocus();
    expect(field(/Название объекта/)).toHaveAccessibleDescription("Укажите название объекта");
    expect(screen.getByText("Шаг 1 из 5")).toBeInTheDocument();
  });

  test("условное поле: год реконструкции связан с годом постройки", async () => {
    const { actor } = await openWizard(validRegistration());
    expect(screen.queryByLabelText(/Год реконструкции/)).not.toBeInTheDocument();
    await actor.click(screen.getByRole("checkbox", { name: "Была реконструкция" }));
    await actor.type(number(/Год реконструкции/), "1990");
    await actor.click(next());
    expect(await screen.findByText("Не раньше 2000")).toBeInTheDocument();

    await actor.clear(number(/Год постройки/));
    await actor.type(number(/Год постройки/), "1980");
    await waitFor(() => expect(screen.queryByText("Не раньше 2000")).not.toBeInTheDocument());
  });

  test("внешнему фактору нужен датчик", async () => {
    const { actor } = await openWizard(validRegistration());
    await goTo(actor, "Шлюзы и датчики", "Модель прогноза");
    await actor.click(screen.getByRole("checkbox", { name: "Влажность" }));
    await actor.click(next());
    expect(await screen.findByText(/Для входа «Влажность» добавьте/)).toBeInTheDocument();

    await actor.click(screen.getByRole("checkbox", { name: "Влажность" }));
    await goTo(actor, "Правила предупреждений");
  });

  test("предупредительный порог должен быть ниже критического", async () => {
    const { actor } = await openWizard(validRegistration());
    await goTo(actor, "Шлюзы и датчики", "Модель прогноза", "Правила предупреждений");
    const warn = number(/Предупредительный порог/);
    await actor.clear(warn);
    await actor.type(warn, "300");
    await actor.click(next());
    expect(await screen.findByText(/Критический порог должен быть больше/)).toBeInTheDocument();

    await actor.clear(warn);
    await actor.type(warn, "100");
    await goTo(actor, "Проверка");
  });
});

describe("Асинхронная проверка номера", () => {
  async function enterSerial(value: string) {
    const { actor } = await openWizard(validRegistration());
    await goTo(actor, "Шлюзы и датчики");
    await actor.clear(field(/Серийный номер/));
    await actor.type(field(/Серийный номер/), value);
    return actor;
  }

  test("пока идёт проверка, «Далее» отключена; свободный номер её включает", async () => {
    await enterSerial("SQ-9005");
    expect(next()).toBeDisabled();
    expect(screen.getByText("Дождитесь проверки номеров")).toBeInTheDocument();
    await waitFor(() => expect(next()).toBeEnabled());
    expect(screen.getAllByText("Номер свободен")).toHaveLength(2);
  });

  test("занятый номер блокирует переход", async () => {
    await enterSerial("SQ-0001");
    expect(await screen.findByText("Этот номер уже зарегистрирован")).toBeInTheDocument();
    expect(field(/Серийный номер/)).toBeInvalid();
    expect(next()).toBeDisabled();
  });

  test("сбой проверки блокирует переход, повтор его открывает", async () => {
    server.use(
      http.get("/api/availability", ({ request }) =>
        request.url.includes("SQ-9006") ? apiError(503, "Сбой") : undefined,
      ),
    );
    const actor = await enterSerial("SQ-9006");
    expect(await screen.findByText("Не удалось проверить номер")).toBeInTheDocument();
    expect(next()).toBeDisabled();

    server.resetHandlers();
    await actor.click(screen.getByRole("button", { name: "Повторить" }));
    await waitFor(() => expect(next()).toBeEnabled());
  });
});

describe("Динамические поля и навигация", () => {
  test("датчики и шлюзы добавляются и удаляются", async () => {
    const { actor } = await openWizard(validRegistration());
    await goTo(actor, "Шлюзы и датчики");
    expect(screen.getByRole("button", { name: "Удалить: Датчик 1" })).toBeDisabled();

    await actor.click(screen.getByRole("button", { name: "Добавить датчик" }));
    await actor.click(screen.getByRole("button", { name: "Добавить шлюз" }));
    expect(screen.getByRole("group", { name: "Датчик 2" })).toBeInTheDocument();

    await actor.click(screen.getByRole("button", { name: "Удалить: Датчик 1" }));
    await actor.click(screen.getByRole("button", { name: "Удалить: Шлюз 1" }));
    expect(screen.queryByRole("group", { name: "Датчик 2" })).not.toBeInTheDocument();
    expect(field(/Серийный номер/)).toHaveValue("");
    expect(screen.getByRole("button", { name: "Добавить шлюз" })).toHaveFocus();
  });

  test("смена типа датчика подставляет его период опроса", async () => {
    const { actor } = await openWizard(validRegistration());
    await goTo(actor, "Шлюзы и датчики");
    await actor.click(screen.getByRole("combobox", { name: /Тип датчика/ }));
    await actor.click(await screen.findByRole("option", { name: "Трещиномер" }));
    expect(number(/Период опроса/)).toHaveValue(3600);
  });

  test("переименованный шлюз помечается в датчике", async () => {
    const { actor } = await openWizard(validRegistration());
    await goTo(actor, "Шлюзы и датчики");
    await actor.type(field(/ID шлюза/), "2");
    expect(screen.getByText("GW-101 (нет в списке)")).toBeInTheDocument();
    await waitFor(() => expect(next()).toBeEnabled());
    await actor.click(next());
    expect(await screen.findByText("Выберите шлюз из списка")).toBeInTheDocument();
  });

  test("«Назад» сохраняет введённое", async () => {
    const { actor } = await openWizard(validRegistration());
    await actor.clear(field(/Название объекта/));
    await actor.type(field(/Название объекта/), "Лицей");
    await goTo(actor, "Шлюзы и датчики");
    await actor.click(screen.getByRole("button", { name: "Назад" }));
    expect(field(/Название объекта/)).toHaveValue("Лицей");
  });

  test("с экрана проверки можно вернуться к нужному шагу", async () => {
    const { actor } = await openWizard(validRegistration());
    await goTo(actor, ...TO_REVIEW);
    expect(screen.getByText("LSTM")).toBeInTheDocument();
    await actor.click(screen.getByRole("button", { name: "Изменить: Модель прогноза" }));
    expect(screen.getByText("Шаг 3 из 5")).toBeInTheDocument();
  });
});

describe("Отправка", () => {
  const submitButton = () => screen.getByRole("button", { name: "Подключить объект" });

  test("успех: сообщение, ссылка на карточку, черновик удалён", async () => {
    const { actor } = await openWizard(validRegistration());
    await goTo(actor, ...TO_REVIEW);
    await actor.click(submitButton());

    expect(await screen.findByText("Объект «Новая школа» подключён")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Открыть карточку объекта" })).toHaveAttribute(
      "href",
      "/buildings/b9",
    );
    expect(sessionStorage).toHaveLength(0);
  });

  test("во время отправки кнопка отключена", async () => {
    server.use(
      http.post("/api/buildings", async () => {
        await delay(200);
        return apiError(500, "Сбой сохранения");
      }),
    );
    const { actor } = await openWizard(validRegistration());
    await goTo(actor, ...TO_REVIEW);
    await actor.click(submitButton());
    expect(screen.getByRole("button", { name: "Отправляем…" })).toBeDisabled();
    expect(await screen.findByText("Сбой сохранения")).toBeInTheDocument();
    expect(screen.getByText("Шаг 5 из 5")).toBeInTheDocument();
  });

  test("409: номер успели занять — возврат на шаг 2", async () => {
    server.use(
      http.post("/api/buildings", () => apiError(409, "SQ-9001 уже зарегистрирован")),
    );
    const { actor } = await openWizard(validRegistration());
    await goTo(actor, ...TO_REVIEW);
    await actor.click(submitButton());
    expect(await screen.findByText("SQ-9001 уже зарегистрирован")).toBeInTheDocument();
    expect(screen.getByText("Шаг 2 из 5")).toBeInTheDocument();
  });
});

test("список инженеров не загрузился: ошибка вместо формы", async () => {
  server.use(http.get("/api/engineers", () => apiError(500, "Нет списка"), { once: true }));
  const { actor } = renderWithStore(<RegistrationWizardContainer />, { user: engineer });
  expect(await screen.findByText("Нет списка")).toBeInTheDocument();
  await actor.click(screen.getByRole("button", { name: "Повторить" }));
  expect(await screen.findByRole("heading", { name: "Объект" })).toBeInTheDocument();
});
