import { makeStore } from "@/core/store/store";
import { login, logout } from "@/features/auth";
import { fetchMe } from "@/features/auth/store/authSlice";
import {
  fetchBuildingDetails,
  fetchBuildings,
  searchBuildings,
} from "@/features/buildings/store/buildingsSlice";
import { selectConditionCounts } from "@/features/buildings/store/selectors";
import { fetchReadings } from "@/features/readings/store/readingsSlice";
import { fetchEngineers, registerBuilding } from "@/features/registration/store/registrationSlice";
import { fetchSensorSeries } from "@/features/sensors/store/sensorsSlice";
import { fetchUsers } from "@/features/users/store/usersSlice";
import { selectNewWarningsCount } from "@/features/warnings/store/selectors";
import { changeWarningStatus, fetchWarnings } from "@/features/warnings/store/warningsSlice";
import { buildingRegistered, warningStatusChanged } from "@/shared/events/domainEvents";
import { DEFAULT_BUILDING_QUERY } from "@/shared/lib/urlQuery";
import { validRegistration } from "../../helpers/registration";
import { clinic, crackSeries, newWarning, school, schoolDetails, viewer } from "../../msw/data";

const query = DEFAULT_BUILDING_QUERY;
const seriesArgs = { buildingId: "b1", sensorId: "s1", query: { days: 7, level: 95 as const } };

describe("связь фич через события", () => {
  const update = {
    buildingId: "b1",
    condition: "normal" as const,
    newWarningsCount: 0,
    sensorId: "s1",
    sensorCondition: "normal" as const,
  };

  test("warningStatusChanged обновляет список, карточку и датчик", () => {
    const { dispatch, getState } = makeStore();
    dispatch(fetchBuildings.fulfilled([school, clinic], "r1"));
    dispatch(fetchBuildingDetails.pending("r2", "b1"));
    dispatch(fetchBuildingDetails.fulfilled(schoolDetails, "r2", "b1"));
    expect(selectConditionCounts(getState())).toMatchObject({ emergency: 1, normal: 1 });

    dispatch(warningStatusChanged(update));
    expect(selectConditionCounts(getState())).toMatchObject({ emergency: 0, normal: 2 });
    const details = getState().buildings.details.data!;
    expect(details.newWarningsCount).toBe(0);
    expect(details.sensors[0].condition).toBe("normal");
  });

  test("событие о незагруженном объекте ничего не ломает", () => {
    const { dispatch, getState } = makeStore();
    dispatch(warningStatusChanged(update));
    expect(getState().buildings.items).toEqual([]);
  });

  test("новый объект добавляется, только если список уже загружен", () => {
    const { dispatch, getState } = makeStore();
    dispatch(buildingRegistered(clinic));
    expect(getState().buildings.items).toHaveLength(0);
    dispatch(fetchBuildings.fulfilled([school], "r1"));
    dispatch(buildingRegistered(clinic));
    expect(getState().buildings.items).toHaveLength(2);
  });
});

describe("устаревшие ответы игнорируются", () => {
  test("поиск", () => {
    const { dispatch, getState } = makeStore();
    dispatch(searchBuildings.pending("old", query));
    dispatch(searchBuildings.pending("new", { ...query, q: "школа" }));
    dispatch(searchBuildings.fulfilled([clinic], "old", query));
    dispatch(searchBuildings.rejected(null, "old", query, { status: 500, message: "Сбой" }));
    expect(getState().buildings.search).toMatchObject({ status: "loading", items: [] });

    dispatch(searchBuildings.fulfilled([school], "new", query));
    expect(getState().buildings.search.items).toEqual([school]);
  });

  test("карточка объекта", () => {
    const { dispatch, getState } = makeStore();
    dispatch(fetchBuildingDetails.pending("old", "b1"));
    dispatch(fetchBuildingDetails.pending("new", "b2"));
    dispatch(fetchBuildingDetails.fulfilled(schoolDetails, "old", "b1"));
    dispatch(fetchBuildingDetails.rejected(null, "old", "b1"));
    expect(getState().buildings.details).toMatchObject({ status: "loading", data: null });
  });

  test("ряд датчика", () => {
    const { dispatch, getState } = makeStore();
    dispatch(fetchSensorSeries.pending("old", seriesArgs));
    dispatch(fetchSensorSeries.pending("new", seriesArgs));
    dispatch(fetchSensorSeries.fulfilled(crackSeries, "old", seriesArgs));
    dispatch(fetchSensorSeries.rejected(null, "old", seriesArgs));
    expect(getState().sensors).toMatchObject({ status: "loading", series: null });
  });
});

describe("сообщение по умолчанию, если сервер не прислал текст", () => {
  const { dispatch, getState } = makeStore();
  const register = validRegistration();
  const change = { id: "w1", action: "close" as const };

  test.each([
    [login.rejected(null, "r", { email: "", password: "" }), () => getState().auth.error],
    [fetchMe.rejected(null, "r"), () => getState().auth.error],
    [fetchBuildings.rejected(null, "r"), () => getState().buildings.error],
    [fetchReadings.rejected(null, "r", 100), () => getState().readings.error],
    [fetchUsers.rejected(null, "r"), () => getState().users.error],
    [fetchWarnings.rejected(null, "r"), () => getState().warnings.error],
    [changeWarningStatus.rejected(null, "r", change), () => getState().warnings.actionError],
    [fetchEngineers.rejected(null, "r"), () => getState().registration.engineers.error],
  ])("$type", (action, readError) => {
    dispatch(action);
    expect(readError()).toMatch(/^Не удалось/);
  });

  test("после неудачной регистрации номера проверяются заново", () => {
    dispatch(registerBuilding.rejected(null, "r", register));
    expect(getState().registration.checks).toEqual({});
  });
});

describe("сессия", () => {
  test("смена пользователя и выход очищают данные", () => {
    const { dispatch, getState } = makeStore();
    dispatch(fetchWarnings.fulfilled([newWarning], "r1"));
    expect(selectNewWarningsCount(getState())).toBe(1);

    dispatch(login.fulfilled(viewer, "r2", { email: viewer.email, password: "" }));
    expect(getState().warnings.items).toEqual([]);
    expect(getState().auth.user).toEqual(viewer);

    dispatch(logout.fulfilled(undefined, "r3"));
    expect(getState().auth).toMatchObject({ user: null, status: "anonymous" });
  });

  test("401 от любой фичи возвращает на вход, другие ошибки — нет", () => {
    const { dispatch, getState } = makeStore();
    dispatch(login.fulfilled(viewer, "r1", { email: viewer.email, password: "" }));
    dispatch(fetchBuildings.rejected(null, "r2", undefined, { status: 500, message: "Сбой" }));
    expect(getState().auth.status).toBe("authenticated");
    dispatch(fetchBuildings.rejected(null, "r3", undefined, { status: 401, message: "Истекла" }));
    expect(getState().auth.status).toBe("anonymous");
  });
});

test("одновременные вызовы fetchBuildings дают один запрос", async () => {
  const { dispatch } = makeStore();
  const results = await Promise.all([dispatch(fetchBuildings()), dispatch(fetchBuildings())]);
  expect(results.map((result) => result.type)).toEqual([
    "buildings/fetchAll/fulfilled",
    "buildings/fetchAll/rejected",
  ]);
});
