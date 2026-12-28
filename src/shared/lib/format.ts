// Часовой пояс задан явно: иначе сервер и браузер отрисуют разное время
// и React сообщит об ошибке гидратации.
const dateTimeFormat = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Almaty",
});

export function formatDateTime(iso: string): string {
  return dateTimeFormat.format(new Date(iso));
}

const dayFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "Asia/Almaty",
});

export function formatDay(iso: string): string {
  return dayFormat.format(new Date(iso));
}

/** Остаток со знаком: «+» — измерение выше прогноза. */
export function formatResidual(value: number, unit: string): string {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)} ${unit}`;
}
