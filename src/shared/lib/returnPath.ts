/** Адрес возврата после входа: только путь внутри сайта, чтобы ссылка не увела на чужой сайт. */
export function getSafeReturnPath(next: string | null): string {
  return next && /^\/(?![/\\])/.test(next) ? next : "/dashboard";
}
