# Мок-API

Реализация: `src/app/api`, данные: `src/mocks`. Формы ответов описаны в `src/shared/types`.

| Метод | Путь                 | Роли                  | Ответ                                      |
| ----- | -------------------- | --------------------- | ------------------------------------------ |
| POST  | `/api/auth/login`    | все                   | `User` и cookie сессии                     |
| POST  | `/api/auth/logout`   | все                   | `{ ok: true }`                             |
| GET   | `/api/auth/me`       | любой вошедший        | `User`                                     |
| GET   | `/api/buildings`     | любой вошедший        | `BuildingSummary[]`, только свои объекты   |
| POST  | `/api/buildings`     | admin, engineer       | 201 и `BuildingSummary`: регистрация объекта |
| GET   | `/api/availability`  | admin, engineer       | `{ available }`: свободен ли номер         |
| GET   | `/api/engineers`     | admin, engineer       | `{ id, name }[]`; инженер видит только себя |
| GET   | `/api/buildings/:id` | любой вошедший        | `BuildingDetails`                          |
| GET   | `/api/buildings/:id/sensors/:sensorId` | любой вошедший | `SensorSeries`: датчик и ряд с прогнозом |
| GET   | `/api/users`         | admin                 | `User[]`                                   |
| GET   | `/api/warnings`      | admin, engineer       | `WarningListItem[]`, только свои объекты   |
| PATCH | `/api/warnings/:id`  | admin, engineer       | `WarningChangeResult`                      |
| GET   | `/api/readings`      | admin, engineer       | `ReadingLogRow[]`, последние `rows` строк  |

`/api/buildings` принимает `q`, `condition`, `sort` (`name`, `condition`, `warnings`); ряд датчика — `days`
(1, 7, 30, 90) и `level` (90, 95). Неизвестные значения заменяются значениями по умолчанию.

`/api/availability` принимает `field` (`gatewayId` или `serial`) и `value`, отвечает за 300–1000 мс. Для номеров,
которые заканчиваются на `503` (например, `SQ-1503`), всегда возвращает 503: так удобно показать состояние ошибки.

Тело `POST /api/buildings` описано схемой `src/shared/schemas/registration.ts`,
[правила отдельно](validation-rules.md).

Тело PATCH: `{ "action": "acknowledge" }` или `{ "action": "close" }`.

`/api/readings?rows=10000` — журнал показаний по всем доступным датчикам, новые сверху. `rows` от 100 до 20 000,
по умолчанию 10 000. В каждой строке есть прогноз заглушки и границы интервала 95 %.

## Ошибки

Тело ошибки: `{ "message": "…" }`.

| Код | Когда                                                              |
| --- | ------------------------------------------------------------------ |
| 400 | неизвестное действие; данные формы не проходят схему               |
| 401 | нет сессии, она истекла или подпись неверна; неверный пароль       |
| 403 | роль не подходит или объект не назначен пользователю               |
| 404 | объект, датчик или предупреждение не найдены                               |
| 409 | действие недоступно в текущем статусе; номер уже зарегистрирован   |
| 503 | демонстрационный сбой проверки номера                              |
| 500 | демонстрационная ошибка: параметр `?fail=1`                        |

Все запросы, кроме выхода, отвечают с задержкой 150–500 мс, чтобы было видно состояние загрузки.
