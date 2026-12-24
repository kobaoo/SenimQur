# Архитектура

Отдельно описаны [маршрутизация](routing.md), [роли и права](rbac.md) и [форма подключения объекта](form.md).

## 1. Слои и зависимости

Стрелка означает «импортирует».

```mermaid
flowchart TD
  app["app — маршруты и страницы"] --> core
  app --> features
  core["core — store, API-клиент, тема, каркас"] -->|"только index.ts"| features
  features["features — auth, buildings, sensors, warnings, readings, users, registration"] -->|"хуки store, apiRequest"| core
  features --> shared["shared — типы, конфиг, чистые функции, UI"]
  core --> shared
  api["app/api — мок-бэкенд"] --> mocks["mocks — генератор и хранилище"]
  mocks --> shared
  features -. "HTTP" .-> api
```

Между `core` и `features` связь двусторонняя: store собирает редьюсеры фич, а фичи используют типизированные хуки.
Цикла при выполнении нет, потому что `core/store/hooks.ts` импортирует из store только типы.

## 2. Поток данных

```mermaid
flowchart LR
  UI["Презентер"] -->|"событие"| C["Контейнер"]
  C --> H["Хук"]
  H -->|"dispatch"| T["Thunk"]
  T --> S["Service"]
  S --> A["apiRequest"]
  A -->|"HTTP"| B["Мок-API"]
  B -->|"ответ"| T
  T -->|"fulfilled / rejected"| R["Reducer"]
  R --> Sel["Selector"]
  Sel --> H
  C -->|"props"| UI
```

## 3. Границы фич и связь через событие

```mermaid
sequenceDiagram
  actor E as Инженер
  participant W as warnings
  participant API as Мок-API
  participant Ev as warningStatusChanged (shared)
  participant B as buildings
  participant D as Сводка и список объектов

  E->>W: Подтвердить
  W->>API: PATCH /api/warnings/:id
  API-->>W: предупреждение и новое состояние объекта
  W->>Ev: dispatch
  Ev->>B: extraReducers
  B->>D: обновлённые категория и счётчик
```

`warnings` и `buildings` не импортируют друг друга: оба знают только о событии.

## 4. Соответствие пайплайну из статьи

| Слой статьи | В проекте                                                                        |
| ----------- | -------------------------------------------------------------------------------- |
| Sensing     | `Sensor`, `Reading`, генератор рядов                                             |
| Edge        | `EdgeNode` (шлюз), флаги качества данных                                         |
| Cloud       | `standInForecast.ts` — заглушка вместо нейросети с интервалом предсказания       |
| Warning     | `evaluateSensor.ts`, `classifyCondition.ts`, фича `warnings`                     |
