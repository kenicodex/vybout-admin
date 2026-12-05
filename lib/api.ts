/**
 * Browser-side client. Calls go to this app's own /api/backend proxy, which attaches the
 * JWT from an httpOnly cookie. This unwraps the backend envelope
 * { success, message, data } and turns failures into ApiError.
 */
export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export function defaultErrorMessage(status: number): string {
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You do not have permission to do this.";
  if (status === 404) return "The requested record was not found.";
  if (status >= 500) return "The server ran into a problem. Try again.";
  return "The request failed.";
}

export async function apiFetch<T>(path: string, options: { method?: Method; body?: unknown } = {}): Promise<T> {
  const { method = "GET", body } = options;
  let res: Response;
  try {
    res = await fetch(`/api/backend/${path.replace(/^\/+/, "")}`, {
      method,
      headers: body !== undefined ? { "content-type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Network error. Check your connection and try again.");
  }

  const json = (await res.json().catch(() => null)) as { success?: boolean; message?: unknown; data?: unknown } | null;
  if (!res.ok || !json || json.success !== true) {
    const message = typeof json?.message === "string" && json.message ? json.message : defaultErrorMessage(res.status);
    if (res.status === 401 && typeof window !== "undefined" && window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
    throw new ApiError(res.status, message);
  }
  return json.data as T;
}

/** Builds a query string, skipping empty values. Returns "" or "?a=b". */
export function toQuery(params: Record<string, string | number | boolean | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") sp.set(key, String(value));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/** Money is integer kobo in the API. 100 kobo = 1 naira. */
export function formatNaira(kobo: number | null | undefined): string {
  if (kobo === null || kobo === undefined) return "-";
  return `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "-" : d.toLocaleString();
}
