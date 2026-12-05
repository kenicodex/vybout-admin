import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { backendFetch, errorBody } from "@/lib/server/backend";
import { SESSION_COOKIE } from "@/lib/session";

/**
 * Authenticated pass-through to the backend. The browser never sees the JWT: this handler
 * attaches it from the httpOnly cookie. Only admin routes and /users/me are forwarded.
 * The backend's response envelope is returned unchanged.
 */
const ALLOWED_PATHS = [/^admin(\/|$)/, /^users\/me$/];

type Ctx = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, ctx: Ctx) {
  const { path } = await ctx.params;
  const subpath = path.join("/");
  if (!ALLOWED_PATHS.some((re) => re.test(subpath))) {
    return NextResponse.json(errorBody("Not found."), { status: 404 });
  }

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json(errorBody("Not signed in."), { status: 401 });

  const rawBody = request.method === "GET" || request.method === "HEAD" ? "" : await request.text();
  const search = new URL(request.url).search;
  const upstream = await backendFetch(subpath, {
    method: request.method,
    token,
    body: rawBody.length > 0 ? rawBody : undefined,
    search,
  });

  const text = await upstream.text();
  const res = new NextResponse(text, {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
  // The backend rejected the token (expired, or account suspended): drop the session.
  if (upstream.status === 401) res.cookies.delete(SESSION_COOKIE);
  return res;
}

export { proxy as GET, proxy as POST, proxy as PATCH, proxy as PUT, proxy as DELETE };
