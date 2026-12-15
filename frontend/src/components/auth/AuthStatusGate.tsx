import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

interface AuthStatus {
  enabled: boolean;
}

/** Whether nginx's Basic Auth perimeter is on: `null` while unknown or when
 * /auth-status.json is unavailable (dev server, tests). */
const BasicAuthStatusContext = createContext<boolean | null>(null);

export function useBasicAuthEnabled(): boolean | null {
  return useContext(BasicAuthStatusContext);
}

/**
 * Authentication itself is entirely owned by nginx and the browser. This
 * component only reports whether the Basic Auth perimeter is configured; it
 * never handles credentials or blocks the application. The "unprotected
 * instance" warning is rendered by AppAccessGate, which also knows whether
 * in-app accounts protect the data — showing it here regardless put it on top
 * of a working sign-in form whenever Basic Auth alone was off.
 */
export function AuthStatusGate({ children }: { children: ReactNode }) {
  const [authEnabled, setAuthEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/auth-status.json", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as AuthStatus;
      })
      .then((status) => setAuthEnabled(status?.enabled ?? null))
      .catch(() => setAuthEnabled(null));
    return () => controller.abort();
  }, []);

  return <BasicAuthStatusContext.Provider value={authEnabled}>{children}</BasicAuthStatusContext.Provider>;
}
