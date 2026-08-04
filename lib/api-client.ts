// Client-side API call wrapper. Every request is routed through /api/proxy
// so the browser never talks to the backend (or holds its JWT) directly —
// the Next.js server attaches the Authorization header from the httpOnly
// cookie on the way through (see app/api/proxy/[...path]/route.ts).

/**
 * Error thrown by `apiFetch` when the backend (via the proxy) responds with
 * a non-2xx status. Carries the HTTP status so callers can branch on it
 * (e.g. treat 401 differently from 409) without re-parsing the response.
 */
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export type QueryValue = string | number | boolean | undefined;

/**
 * Turns a flat object into a `?key=value&...` query string.
 * Keys with `undefined` or empty-string values are dropped instead of
 * being sent as literal "undefined"/empty params, so optional filters
 * (e.g. dashboard term/department/lecture filters) can be passed in
 * unconditionally without callers having to prune them first.
 */
export function buildQuery(query?: Record<string, QueryValue>): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, QueryValue>;
  body?: unknown;
}

/**
 * Calls the backend through the same-origin proxy route.
 *
 * @param path Backend path starting with "/", e.g. "/departments".
 * @param options.body Plain object bodies are JSON-encoded; a `FormData`
 *   body (used for the score Excel upload) is passed through untouched so
 *   the browser sets the multipart boundary itself.
 */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", query, body } = options;
  const isFormData = body instanceof FormData;

  const res = await fetch(`/api/proxy${path}${buildQuery(query)}`, {
    method,
    // Omit the content-type header for FormData bodies — fetch needs to
    // set its own header (including the multipart boundary) for that case.
    headers: isFormData ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
  });

  // DELETE endpoints in this backend return 204 with an empty body.
  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(data?.message ?? "요청 처리 중 오류가 발생했습니다.", res.status);
  }

  return data as T;
}

// Used as SWR's fetcher. The SWR key is expected to already be the full
// path including any query string built via `buildQuery`.
export const fetcher = <T,>(path: string): Promise<T> => apiFetch<T>(path);
