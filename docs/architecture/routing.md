# Маршрутизация (A3)

## Дерево маршрутов и layouts

```mermaid
flowchart TD
  proxy{{"proxy.ts: сессия и роль"}}
  proxy -->|"нет сессии"| login["/login?next=…"]
  proxy -->|"роль не подходит, 403"| forbidden["/forbidden"]
  public["/status/[id] — публичная, SSG"]
  proxy -->|"доступ есть"| app["(app)/layout: шапка и навигация"]

  app --> dashboard["/dashboard"]
  app --> buildings["/buildings?q=&condition=&sort="]
  app --> new["/buildings/new — admin, engineer"]
  app --> card["buildings/[id]/layout: шапка объекта и вкладки"]
  app --> warnings["/warnings — admin, engineer"]
  app --> readings["/readings?rows= — admin, engineer"]
  app --> settings["/settings"]
  app --> admin["admin/layout — admin"]

  card --> overview["/buildings/[id]"]
  card --> sensors["/buildings/[id]/sensors"]
  card --> chart["/buildings/[id]/sensors/[sensorId]?days=&level="]
  card --> bwarnings["/buildings/[id]/warnings — admin, engineer"]
  admin --> users["/admin/users"]
```

`/login`, `/status` и API не проходят через `proxy.ts`. У API своя проверка `withUser`, она отвечает JSON, а не редиректом.

## Параметры адреса

| Страница              | Параметр    | Значения                                          | По умолчанию |
| --------------------- | ----------- | ------------------------------------------------- | ------------ |
| `/buildings`          | `q`         | текст                                             | пусто        |
|                       | `condition` | `normal`, `serviceable`, `limited`, `emergency`   | все          |
|                       | `sort`      | `name`, `condition`, `warnings`                   | `name`       |
| `…/sensors/[sensorId]` | `days`     | 1, 7, 30, 90                                      | 7            |
|                       | `level`     | 90, 95                                            | 95           |

Неизвестное значение заменяется значением по умолчанию (`shared/lib/urlQuery.ts`).

## От адреса к данным

```mermaid
sequenceDiagram
  actor U as Пользователь
  participant UI as Фильтры
  participant URL as Адрес страницы
  participant H as useBuildingSearch
  participant T as searchBuildings (thunk)
  participant API as GET /api/buildings

  U->>UI: вводит текст
  Note over UI: пауза 400 мс
  UI->>URL: router.replace(?q=…)
  URL->>H: useSearchParams
  H->>T: abort() прошлого запроса
  H->>T: dispatch с новым query
  T->>API: fetch с signal
  API-->>T: список
  Note over T: requestId не последний — ответ игнорируется
```
