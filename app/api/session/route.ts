import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { backendFetch, errorBody } from "@/lib/server/backend";
import { SESSION_COOKIE, hasAdminRole } from "@/lib/session";
import type { Role, SessionUser } from "@/types/admin";

interface BackendMe {
  success: boolean;
  data: { id: string; email: string; roles: Role[]; profile: { displayName: string | null } | null } | null;
}

/** GET: restore the session from the httpOnly cookie via GET /users/me. */
export async function GET() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json(errorBody("Not signed in."), { status: 401 });

  const upstream = await backendFetch("users/me", { token });
  if (!upstream.ok) {
    const res = NextResponse.json(errorBody("Your session has expired. Please sign in again."), { status: 401 });
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }
  const json = (await upstream.json()) as BackendMe;
  if (!json.data) return NextResponse.json(errorBody("Could not load your profile."), { status: 502 });

  if (!hasAdminRole(json.data.roles)) {
    const res = NextResponse.json(errorBody("This account does not have admin access."), { status: 403 });
    res.cookies.delete(SESSION_COOKIE);
    return res;
  }

  const user: SessionUser = {
    id: json.data.id,
    email: json.data.email,
    roles: json.data.roles,
    displayName: json.data.profile?.displayName ?? null,
  };
  return NextResponse.json({ success: true, message: "Session active", data: { user } });
}

/** DELETE: sign out by clearing the cookie. The JWT is stateless, so nothing is revoked server-side. */
export async function DELETE() {
  const res = NextResponse.json({ success: true, message: "Signed out", data: null });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
