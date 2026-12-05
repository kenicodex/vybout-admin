"use client";
import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

/**
 * Loads an admin endpoint. Pass null to skip. Exposes loading, error and reload so pages can
 * render loading, error, empty and success states.
 */
export function useFetch<T>(path: string | null) {
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({
    data: null,
    error: null,
    loading: path !== null,
  });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (path === null) return;
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    apiFetch<T>(path)
      .then((data) => {
        if (active) setState({ data, error: null, loading: false });
      })
      .catch((err: unknown) => {
        if (active) {
          setState({ data: null, error: err instanceof Error ? err.message : "Something went wrong.", loading: false });
        }
      });
    return () => {
      active = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
