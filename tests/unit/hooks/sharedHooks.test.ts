import { act, renderHook } from "@testing-library/react";
import { useDebounce } from "@/shared/hooks/useDebounce";
import { useLocalStorage } from "@/shared/hooks/useLocalStorage";
import { useQueryParams } from "@/shared/hooks/useQueryParams";
import { useSearchDraft } from "@/shared/hooks/useSearchDraft";
import { currentUrl, router, setUrl } from "../../helpers/navigation";

const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));

describe("хуки с таймером", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test("useDebounce отдаёт значение после паузы, новый ввод начинает отсчёт заново", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: "а" },
    });
    rerender({ value: "аб" });
    wait(299);
    expect(result.current).toBe("а");

    rerender({ value: "абв" });
    wait(299);
    expect(result.current).toBe("а");
    wait(1);
    expect(result.current).toBe("абв");
  });

  test("useSearchDraft показывает ввод сразу, а сохраняет один раз после паузы", () => {
    const onCommit = jest.fn();
    const { result } = renderHook(() => useSearchDraft("из адреса", onCommit, 400));
    expect(result.current[0]).toBe("из адреса");

    act(() => result.current[1]("ш"));
    act(() => result.current[1]("шк"));
    expect(result.current[0]).toBe("шк");
    expect(onCommit).not.toHaveBeenCalled();

    wait(400);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith("шк");
  });
});

describe("useLocalStorage", () => {
  test("начальное значение, запись и чтение", () => {
    const { result } = renderHook(() => useLocalStorage<string>("theme", "light"));
    expect(result.current[0]).toBe("light");
    act(() => result.current[1]("dark"));
    expect(result.current[0]).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
  });
});

describe("useQueryParams", () => {
  test("push добавляет параметр, replace удаляет пустой", () => {
    setUrl("/buildings?q=школа");
    const { result } = renderHook(() => useQueryParams());

    act(() => result.current.setParam("sort", "warnings"));
    expect(result.current.params.get("q")).toBe("школа");
    expect(result.current.params.get("sort")).toBe("warnings");
    expect(router.push).toHaveBeenCalledTimes(1);

    act(() => result.current.setParam("q", "", "replace"));
    act(() => result.current.setParam("sort", "", "replace"));
    expect(router.replace).toHaveBeenCalledTimes(2);
    expect(currentUrl()).toBe("/buildings");
  });
});
