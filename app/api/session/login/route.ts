import { NextResponse } from "next/server";
import { backendFetch, errorBody } from "@/lib/server/backend";
import { SESSION_COOKIE, SESSION_MAX_AGE, hasAdminRole } from "@/lib/session";
import type { Role, SessionUser } from "@/types/admin";

interface BackendLogin {
  success: boolean;
  message: string;
  data: { accessToken: string; user: { id: string; email: string; roles: Role[] } } | null;
}

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(errorBody("Invalid request body."), { status: 400 });
  }
  if (typeof body.email !== "string" || typeof body.password !== "string") {
    return NextResponse.json(errorBody("Email and password are required."), { status: 400 });
  }

  const upstream = await backendFetch("auth/login", {
    method: "POST",
    body: JSON.stringify({ email: body.email, password: body.password }),
  });
  const json = (await upstream.json().catch(() => null)) as BackendLogin | null;
  if (!upstream.ok || !json?.success || !json.data) {
    // Backend errors pass through: 401 for bad credentials or suspended accounts.
    return NextResponse.json(errorBody(json?.message || "Sign in failed."), { status: upstream.status || 500 });
  }

  const { accessToken, user } = json.data;
  // Do not store the token for accounts that cannot use the admin app.
  if (!hasAdminRole(user.roles)) {
    return NextResponse.json(
      errorBody("This account does not have admin access. Sign in with an ADMIN or SUPER_ADMIN account."),
      { status: 403 },
    );
  }

  const session: SessionUser = { id: user.id, email: user.email, roles: user.roles };
  const res = NextResponse.json({ success: true, message: "Signed in", data: { user: session } });
  res.cookies.set(SESSION_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
