import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeModeProvider, useThemeMode } from "@/core/theme/ThemeModeProvider";
import { ThemeToggle } from "@/core/theme/ThemeToggle";
import { BuildingDetailsCard } from "@/features/buildings/components/presentational/BuildingDetailsCard";
import { WarningTable } from "@/features/warnings/components/presentational/WarningTable";
import { CONDITION_CATEGORIES, CONDITION_ORDER } from "@/shared/config/conditionCategories";
import { AsyncContent } from "@/shared/ui/AsyncContent";
import { ConditionBadge } from "@/shared/ui/ConditionBadge";
import { NavLink } from "@/shared/ui/NavLink";
import { setUrl } from "../../helpers/navigation";
import { newWarning, schoolDetails } from "../../msw/data";

test.each(CONDITION_ORDER)("ConditionBadge %s: есть и текст, и иконка", (category) => {
  const { container } = render(<ConditionBadge category={category} />);
  expect(screen.getByText(CONDITION_CATEGORIES[category].label)).toBeInTheDocument();
  expect(container.querySelector("svg")).toBeInTheDocument();
});

describe("AsyncContent", () => {
  const show = (status: "idle" | "loading" | "succeeded" | "failed", error: string | null = null) => {
    const onRetry = jest.fn();
    render(
      <AsyncContent status={status} error={error} onRetry={onRetry}>
        Данные
      </AsyncContent>,
    );
    return onRetry;
  };

  test.each(["idle", "loading"] as const)("%s: скелетон без данных", (status) => {
    show(status);
    expect(screen.getByRole("status", { name: "Загрузка" })).toBeInTheDocument();
    expect(screen.queryByText("Данные")).not.toBeInTheDocument();
  });
  test("succeeded: данные", () => {
    show("succeeded");
    expect(screen.getByText("Данные")).toBeInTheDocument();
  });
  test("failed: сообщение и повтор", async () => {
    const onRetry = show("failed", "Сбой");
    expect(screen.getByRole("alert")).toHaveTextContent("Сбой");
    await userEvent.click(screen.getByRole("button", { name: "Повторить" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
  test("failed без текста: сообщение по умолчанию", () => {
    show("failed");
    expect(screen.getByRole("alert")).toHaveTextContent("Не удалось загрузить данные");
  });
});

describe("NavLink", () => {
  test.each([
    ["/buildings/b1", false, true],
    ["/buildings/b1", true, false],
    ["/buildings", true, true],
    ["/warnings", false, false],
  ])("адрес %s, exact=%s → активна: %s", (url, exact, active) => {
    setUrl(url);
    render(
      <NavLink href="/buildings" exact={exact}>
        Объекты
      </NavLink>,
    );
    const link = screen.getByRole("link", { name: "Объекты" });
    if (active) expect(link).toHaveAttribute("aria-current", "page");
    else expect(link).not.toHaveAttribute("aria-current");
  });
});

describe("WarningTable", () => {
  test("действие зависит от статуса", async () => {
    const onAction = jest.fn();
    render(
      <WarningTable
        warnings={[
          newWarning,
          { ...newWarning, id: "w2", status: "acknowledged" },
          { ...newWarning, id: "w3", status: "closed" },
        ]}
        updatingIds={[]}
        onAction={onAction}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Подтвердить" }));
    await userEvent.click(screen.getByRole("button", { name: "Закрыть" }));
    expect(onAction.mock.calls).toEqual([
      ["w1", "acknowledge"],
      ["w2", "close"],
    ]);
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  test("во время запроса кнопка отключена", () => {
    render(<WarningTable warnings={[newWarning]} updatingIds={["w1"]} onAction={jest.fn()} />);
    expect(screen.getByRole("button", { name: "Подтвердить" })).toBeDisabled();
  });
});

describe("BuildingDetailsCard", () => {
  test("обычный объект", () => {
    render(<BuildingDetailsCard building={schoolDetails} />);
    expect(screen.getByText(/gw-b1: на связи/)).toBeInTheDocument();
    expect(screen.queryByText("Модель прогноза")).not.toBeInTheDocument();
  });

  test("объект из мастера: реконструкция, модель, несколько шлюзов", () => {
    render(
      <BuildingDetailsCard
        building={{
          ...schoolDetails,
          reconstructionYear: 2010,
          monitoring: { family: "LSTM", horizonHours: 24, level: 90, inputs: ["load"], k: 4 },
          gateways: [
            { id: "GW-1", buildingId: "b1", status: "offline", lastSeen: null },
            { ...schoolDetails.gateways[0], id: "GW-2", status: "offline" },
          ],
        }}
      />,
    );
    expect(screen.getByText("Шлюзы")).toBeInTheDocument();
    expect(screen.getByText(/GW-1: ещё не выходил на связь; GW-2: нет связи/)).toBeInTheDocument();
    expect(screen.getByText("2010")).toBeInTheDocument();
    expect(screen.getByText("LSTM, 24 ч, 90 %, k = 4, нагрузка")).toBeInTheDocument();
  });
});

describe("Тема", () => {
  test("переключается и запоминается", async () => {
    render(
      <ThemeModeProvider>
        <ThemeToggle />
      </ThemeModeProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Включить тёмную тему" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    await userEvent.click(screen.getByRole("button", { name: "Включить светлую тему" }));
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  test("вне провайдера хук сообщает об ошибке", () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const Broken = () => useThemeMode().mode;
    expect(() => render(<Broken />)).toThrow("внутри ThemeModeProvider");
    jest.restoreAllMocks();
  });
});
