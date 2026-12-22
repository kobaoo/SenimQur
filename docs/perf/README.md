# A2: замеры производительности журнала показаний

Страница: `/readings`, 10 000 строк, вход под `admin@senimqur.test`.

Версии в git:

| Тег / коммит   | Что внутри                                                  |
| -------------- | ----------------------------------------------------------- |
| `a2-slow`      | исходная медленная версия                                   |
| `5d3d7aa`      | + `useMemo` для расчётов                                    |
| `e0eb924`      | + `React.memo` для строк, таблицы, сводки, графика; `useCallback` |
| `a03fac5`      | + debounce поиска                                           |
| `9d1e472`      | + виртуализация `react-window`                              |
| `988ab13`      | + `React.lazy` и `Suspense` для графика                     |
| `a2-optimized` | + `style` от react-window не ломает `memo` строки           |

## Протокол (одинаковый до и после)

1. Production-сборка: `npm run build && npx next start -p 3100`.
2. Lighthouse 12.8.2, headless Chrome 159, чистый временный профиль без расширений.
   Мобильный профиль, simulated throttling: CPU 4×, RTT 150 мс, 1,6 Мбит/с.
3. Пять прогонов подряд, в таблице медиана. Во время замеров на компьютере больше ничего не запускалось.
4. Команда: `node scripts/lighthouse-median.mjs http://localhost:3100/readings <email> <пароль> <метка> 5`.
   Отчёт медианного прогона лежит в `docs/perf/lighthouse/<метка>.html`.
5. Первичный JS: `node scripts/measure-route-js.mjs http://localhost:3100/<страница> <email> <пароль>`.
   Скрипт скачивает HTML страницы и складывает размеры всех `<script src>`. Чанки, которые грузит `React.lazy`,
   сюда не входят.

## Результаты Lighthouse (`/readings`, медиана из 5)

| Метрика                    | `a2-slow` | после memo (`a03fac5`) | после виртуализации (`9d1e472`) | `a2-optimized` | Изменение |
| -------------------------- | --------: | ---------------------: | ------------------------------: | -------------: | --------: |
| Performance score          |        54 |                     54 |                              68 |             84 |   +55,6 % |
| FCP, мс                    |       776 |                    777 |                             789 |            769 |    −0,9 % |
| LCP, мс                    |     3 912 |                  3 867 |                           3 906 |          3 393 |   −13,3 % |
| TBT, мс                    |    13 998 |                 13 505 |                             805 |            336 |   −97,6 % |
| Speed Index, мс            |     5 502 |                  5 231 |                           2 997 |          2 326 |   −57,7 % |
| CLS                        |         0 |                      0 |                               0 |              0 |       0   |
| DOM-узлов                  |    94 531 |                 94 531 |                             257 |            274 |   −99,7 % |
| Работа главного потока, мс |    23 859 |                 22 937 |                           2 809 |          1 771 |   −92,6 % |
| Скрипты (передано), KB     |     366,9 |                  367,0 |                           372,8 |          260,7 |   −28,9 % |

Промежуточный замер на `988ab13` (до последнего коммита) дал Performance 82, TBT 368 мс, DOM 257 — то есть
последний коммит на загрузку не влияет, он нужен для кликов. DOM вырос на 17 узлов из-за обёрток видимых строк.

LCP почти не меняется: LCP-элемент — абзац под заголовком страницы, а он появляется только после клиентской проверки
входа (`AuthGate` ждёт `/api/auth/me`). Таблица на LCP не влияет. Это исправит серверная проверка сессии в A3.

Изменение считается как `(после − до) / до` между `a2-slow` и `a2-optimized`.

## Первичный JS по страницам

| Страница     | `a2-slow`, KB (gzip) | `a2-optimized`, KB (gzip) | Изменение gzip |
| ------------ | -------------------: | ------------------------: | -------------: |
| `/readings`  |     1 308,5 (400,7)  |            921,8 (294,7)  |        −26,5 % |
| `/dashboard` |     1 308,5 (400,7)  |            921,8 (294,7)  |        −26,5 % |
| `/login`     |     1 299,8 (397,6)  |            913,0 (291,5)  |        −26,7 % |

В `a2-slow` recharts лежал в общем чанке (≈ 416 KB) и грузился на каждой странице, даже на `/login`. После
`React.lazy` он вынесен в отдельный чанк ≈ 398 KB, который скачивается только при первом клике по строке.

## Взаимодействие (React DevTools Profiler) — замеряет студент

Lighthouse измеряет только загрузку. Эффект `memo`, `useCallback`, `useMemo` и debounce виден при вводе в поиск и
клике по строке, поэтому его нужно снять в Profiler.

Как снимать (одинаково для обеих версий):

1. `git checkout a2-slow` (потом `a2-optimized`), `npm run build:profile && npx next start -p 3100`.
   `build:profile` включает профилирование React в production-сборке.
2. Chrome, окно инкогнито с установленным React DevTools, DevTools → Performance → CPU 4× slowdown.
3. Войти администратором, открыть `/readings`, дождаться таблицы.
4. Profiler → включить «Record why each component rendered» → Record → набрать в поиске `SQ-001` (6 символов) →
   Stop. Затем отдельной записью: один клик по строке.
5. Скриншоты сохранить в `docs/perf/img/` (`profiler-typing-slow.png`, `profiler-typing-optimized.png`,
   `profiler-click-slow.png`, `profiler-click-optimized.png`).

| Метрика (10 000 строк, CPU 4×)                        | `a2-slow`                   | `a2-optimized`              | Изменение |
| ----------------------------------------------------- | --------------------------- | --------------------------- | --------: |
| INP при вводе в поиск (Performance → Live metrics), мс | 2 552                       | 176                         |   −93,1 % |
| Самый долгий коммит при вводе, render, мс (Profiler)  | не снимался                 | 107,5                       |         — |
| Первый коммит при вводе, мс (Profiler)                | не снимался                 | 15,6 (коммит 1 из 20)       |         — |
| Строк `role="row"` в DOM после ввода `SQ-001`         | 2 001 (2 000 строк + шапка) | 21 (20 строк + шапка)       |   −99,0 % |
| Коммит при клике по строке, render, мс                | 9 299,3                     | 118,5                       |   −98,7 % |
| Коммит при клике по строке, layout effects, мс        | 2 887,5                     | 35,5                        |   −98,8 % |

Скриншоты лежат в `docs/perf/img/`:

| Файл                                  | Что на нём                                                        |
| ------------------------------------- | ----------------------------------------------------------------- |
| `lighthouse-slow.png`                 | отчёт Lighthouse `a2-slow`                                        |
| `lighthouse-optimized.png`            | отчёт Lighthouse `a2-optimized`                                   |
| `performance-live-metrics-slow.png`   | INP 2 552 мс при вводе в поиск, `a2-slow`                         |
| `console-dom-rows-slow.png`           | `querySelectorAll('[role="row"]').length` = 2001 после ввода `SQ-001`, `a2-slow` |
| `profiler-click-slow.png`             | Profiler, клик по строке: render 9 299,3 мс, `a2-slow`            |
| `profiler-click-optimized.png`        | Profiler, клик по строке: render 118,5 мс, `a2-optimized`         |
| `profiler-typing-optimized.png`       | Profiler, ввод `SQ-001`: первый коммит 15,6 мс, `a2-optimized`    |
| `profiler-typing-longest-optimized.png`, `profiler-typing-longest-info-optimized.png` | самый долгий коммит при вводе: render 107,5 мс, layout effects 39,2 мс, `a2-optimized` |
| `performance-live-metrics-optimized.png` | INP 176 мс при вводе в поиск, `a2-optimized`                   |
| `dom-rows-optimized.png`              | 21 элемент `role="row"` в DOM после ввода `SQ-001`, `a2-optimized` |
| `analyze-slow.png`                    | `npm run analyze`: recharts в начальной загрузке                  |
| `analyze-optimized.png`               | `npm run analyze`: recharts «Behind async boundary»               |
| `network-lazy-chart.png`              | Network: после клика по строке догружаются два JS-чанка           |
| `profiler-slow-other-commit-a.png`, `profiler-slow-other-commit-b.png` | мелкие коммиты (12,1 и 20,2 мс) из записи `a2-slow`; в отчёте не используются |

Оговорки:

- Коммит при клике в `a2-optimized` (118,5 мс) включает первое монтирование графика, то есть это верхняя оценка. Строка
  таблицы при этом перерисовывается быстрее.
- Скриншоты Lighthouse взяты из прогона с медианным Performance. Их TBT (`a2-slow` 11 960 мс, `a2-optimized` 350 мс)
  не совпадает с медианой по каждой метрике в таблице выше (13 998 и 336 мс): медиана считается отдельно для каждой метрики.
- INP снят в Performance → Live metrics, а коммиты — в Profiler. Это разные инструменты, напрямую их не сравнивать.

Чего ожидать, чтобы проверить себя: в `a2-slow` каждая клавиша перерисовывает все 10 000 строк. В `a2-optimized`
при наборе `ReadingsTable` не перерисовывается до паузы 300 мс, а при клике перерисовываются только строки, у
которых поменялся `isSelected`, и только среди видимых.

## Анализ бандла — скриншот делает студент

`npm run analyze` строит проект и открывает интерактивную карту чанков на `http://localhost:4000`. Нужны два
скриншота: на `a2-slow` (recharts внутри общего чанка) и на `a2-optimized` (recharts отдельным чанком). Сохранить в
`docs/perf/img/analyze-slow.png` и `docs/perf/img/analyze-optimized.png`.
