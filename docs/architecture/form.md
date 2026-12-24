# Форма подключения объекта (A4)

Мастер `/buildings/new`: четыре шага ввода и экран проверки. Код: `src/features/registration`.

## Архитектура формы

```mermaid
flowchart TD
  page["/buildings/new"] --> container["RegistrationWizardContainer"]
  container --> hook["useRegistrationWizard: один useForm, шаг, черновик, отправка"]
  container --> steps["Шаги: Building, Equipment, Model, Rules, проверка"]
  container --> nav["WizardNavigationContainer: Назад, Далее, Отправить"]
  steps --> field["FormTextField"]
  steps --> idField["IdentifierFieldContainer"]
  idField --> check["useAvailabilityCheck: пауза 450 мс, отмена"]
  check --> slice["registrationSlice.checks"]
  slice --> nav
  check -->|"GET /api/availability"| api["Мок-API"]
  hook -->|"zodResolver"| schema["registrationSchema (Zod)"]
  hook -->|"POST /api/buildings"| api
  api -->|"та же схема"| schema
  hook <--> draft["sessionStorage: черновик"]
```

## Модель данных формы

```mermaid
classDiagram
  class RegistrationValues {
    building
    equipment
    model
    rules
  }
  class Building {
    name
    address
    structureType
    storeys
    yearBuilt
    seismicZone
    isReconstructed
    reconstructionYear
  }
  class Gateway {
    id
    location
  }
  class Sensor {
    serial
    type
    gatewayId
    location
    sampleRateSec
  }
  class Model {
    family
    horizonHours
    level
    inputs
  }
  class Threshold {
    sensorType
    fixedWarn
    fixedCritical
  }
  class Rules {
    k
    engineerId
  }
  RegistrationValues *-- Building : шаг 1
  RegistrationValues *-- "1..10" Gateway : шаг 2
  RegistrationValues *-- "1..50" Sensor : шаг 2
  RegistrationValues *-- Model : шаг 3
  RegistrationValues *-- Rules : шаг 4
  Rules *-- "1..5" Threshold
  Sensor --> Gateway : gatewayId
  Threshold ..> Sensor : тип датчика из шага 2
  Model ..> Sensor : inputs требуют датчик нужного типа
```

Ключ шага совпадает с ключом в схеме. Поэтому один шаг проверяется вызовом `trigger("equipment")`.

## Асинхронная проверка номера

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> checking : формат верный
  checking --> available : номер свободен
  checking --> taken : номер занят
  checking --> error : нет связи или 5xx
  error --> checking : «Повторить»
  available --> idle : значение изменено
  taken --> idle : значение изменено
```

«Далее» на шаге 2 и отправка доступны, только если все номера в состоянии `available`.
