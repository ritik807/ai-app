import { useState, useEffect, useCallback } from "react";
import type { AuthUser } from "@workspace/api-client-react";

export type { AuthUser };

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** Navigate to the login page (form). */
  login: () => void;
  /** Navigate to the signup page (form). */
  signup: () => void;
  /** Submit credentials to /api/auth/login. Throws on failure. */
  loginWithCredentials: (email: string, password: string) => Promise<AuthUser>;
  /** Submit a signup form to /api/auth/signup. Throws on failure. */
  signupWithCredentials: (input: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }) => Promise<AuthUser>;
  /** POST /api/auth/logout, clear local user, redirect to home. */
  logout: () => Promise<void>;
}

function basePath(): string {
  return import.meta.env.BASE_URL.replace(/\/+$/, "") || "";
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error ?? `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/auth/user", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ user: AuthUser | null }>;
      })
      .then((data) => {
        if (!cancelled) {
          setUser(data.user ?? null);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null);
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(() => {
    window.location.href = `${basePath()}/login`;
  }, []);

  const signup = useCallback(() => {
    window.location.href = `${basePath()}/signup`;
  }, []);

  const loginWithCredentials = useCallback(
    async (email: string, password: string): Promise<AuthUser> => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) throw new Error(await parseError(res));
      const data = (await res.json()) as { user: AuthUser };
      setUser(data.user);
      return data.user;
    },
    [],
  );

  const signupWithCredentials = useCallback(
    async (input: {
      email: string;
      password: string;
      firstName?: string;
      lastName?: string;
    }): Promise<AuthUser> => {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error(await parseError(res));
      const data = (await res.json()) as { user: AuthUser };
      setUser(data.user);
      return data.user;
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Ignore network errors on logout — we still want to clear local state.
    }
    setUser(null);
    window.location.href = `${basePath()}/`;
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    signup,
    loginWithCredentials,
    signupWithCredentials,
    logout,
  };
}
