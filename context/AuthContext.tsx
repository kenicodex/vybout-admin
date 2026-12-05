"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { SessionUser } from "@/types/admin";
import { hasAdminRole, isSuperAdmin } from "@/lib/session";
import { ApiError, defaultErrorMessage } from "@/lib/api";

type SessionStatus = "loading" | "authenticated" | "anonymous";

interface AuthContextValue {
  status: SessionStatus;
  user: SessionUser | null;
  isSuperAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [user, setUser] = useState<SessionUser | null>(null);

  // Restore the session from the httpOnly cookie on load.
  useEffect(() => {
    let active = true;
    fetch("/api/session", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as { data?: { user: SessionUser } } | null;
        if (!active) return;
        if (res.ok && json?.data?.user && hasAdminRole(json.data.user.roles)) {
          setUser(json.data.user);
          setStatus("authenticated");
        } else {
          setUser(null);
          setStatus("anonymous");
        }
      })
      .catch(() => {
        if (active) setStatus("anonymous");
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    let res: Response;
    try {
      res = await fetch("/api/session/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
        cache: "no-store",
      });
    } catch {
      throw new ApiError(0, "Network error. Check your connection and try again.");
    }
    const json = (await res.json().catch(() => null)) as { message?: string; data?: { user: SessionUser } } | null;
    if (!res.ok || !json?.data?.user) {
      throw new ApiError(res.status, json?.message || defaultErrorMessage(res.status));
    }
    setUser(json.data.user);
    setStatus("authenticated");
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/session", { method: "DELETE", cache: "no-store" }).catch(() => undefined);
    setUser(null);
    setStatus("anonymous");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, isSuperAdmin: isSuperAdmin(user?.roles), login, logout }),
    [status, user, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
