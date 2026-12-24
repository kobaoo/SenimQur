/** Ошибка API в виде простого объекта: в Redux нельзя хранить экземпляры классов. */
export interface ApiErrorInfo {
  /** HTTP-статус; 0 означает, что сервер недоступен. */
  status: number;
  message: string;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  signal?: AbortSignal;
}

/** Единственное место с fetch: формат запросов и ошибок меняется только здесь. */
export async function apiRequest<T>(
  path: string,
  { method = "GET", body, signal }: RequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch {
    throw new ApiError(0, "Нет связи с сервером. Проверьте подключение.");
  }

  // fetch не считает 4xx/5xx ошибкой, поэтому проверяем сами.
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(response.status, data?.message ?? "Неизвестная ошибка сервера");
  }
  return response.json();
}

export function toApiErrorInfo(error: unknown): ApiErrorInfo {
  if (error instanceof ApiError) return { status: error.status, message: error.message };
  return { status: 0, message: "Непредвиденная ошибка" };
}
