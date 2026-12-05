import { getApiBaseUrl } from "@/lib/config";

export interface ErrorBody {
  success: false;
  message: string;
  data: null;
}

export function errorBody(message: string): ErrorBody {
  return { success: false, message, data: null };
}

/**
 * Server-side fetch to the backend. Never throws: network or config errors become a 502
 * response with the standard error envelope, so route handlers can just check res.ok.
 */
export async function backendFetch(
  path: string,
  init: { method?: string; token?: string; body?: string; search?: string } = {},
): Promise<Response> {
  try {
    const headers: Record<string, string> = {};
    if (init.token) headers.authorization = `Bearer ${init.token}`;
    if (init.body !== undefined) headers["content-type"] = "application/json";
    return await fetch(`${getApiBaseUrl()}/${path}${init.search ?? ""}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body,
      cache: "no-store",
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "unknown error";
    return Response.json(errorBody(`Could not reach the API (${reason}). Check NEXT_PUBLIC_API_URL and that the backend is running.`), { status: 502 });
  }
}
