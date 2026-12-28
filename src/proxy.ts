import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/core/server/session";
import { canOpenPage } from "@/shared/config/roles";

/** Выполняется на сервере до отрисовки страницы: вход → роль → страница. */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const user = await getSessionUser();

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname + search);
    return NextResponse.redirect(loginUrl);
  }
  if (!canOpenPage(user.role, pathname)) {
    return NextResponse.rewrite(new URL("/forbidden", request.url), { status: 403 });
  }
  return NextResponse.next();
}

// Закрыто всё, кроме входа, публичного статуса, статики и API: у API своя проверка (withUser), она отвечает JSON.
export const config = {
  matcher: ["/((?!api/|_next/|login$|status/|robots.txt$|favicon.ico$).*)"],
};
