import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  clearSession,
  getStoredSession,
  setSession,
  setUnauthorizedListener,
} from '@/services';
import type { AuthStatus, AuthUserSummary } from '@/types';

export interface AuthContextValue {
  status: AuthStatus;
  isAuthenticated: boolean;
  token: string | null;
  user: AuthUserSummary | null;
  signIn: (token: string, user?: AuthUserSummary) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Proveedor base de autenticación para FactuRD.
 *
 * NOTA PARA INTEGRANTE 2 (Cuenta y autenticación):
 * - Este proveedor ya persiste el token con Expo SecureStore y escucha errores 401.
 * - Cuando el formulario de login esté conectado al endpoint real en Swagger,
 *   llama a `signIn(token, user)` al autenticarse y a `signOut()` al cerrar sesión.
 * - Si el equipo decide proteger rutas automáticamente cuando `status === 'unauthenticated'`,
 *   coordina el guard con el capitán en `src/app/_layout.tsx`.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUserSummary | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      const stored = await getStoredSession();
      if (stored.token) {
        setToken(stored.token);
        setUser(stored.user);
        setStatus('authenticated');
      } else {
        setToken(null);
        setUser(null);
        setStatus('unauthenticated');
      }
    } catch {
      setToken(null);
      setUser(null);
      setStatus('unauthenticated');
    }
  }, []);

  const signIn = useCallback(async (newToken: string, newUser?: AuthUserSummary) => {
    await setSession(newToken, newUser);
    setToken(newToken.trim());
    setUser(newUser ?? null);
    setStatus('authenticated');
  }, []);

  const signOut = useCallback(async () => {
    await clearSession();
    setToken(null);
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function hydrateSession() {
      try {
        const stored = await getStoredSession();
        if (!isMounted) return;
        if (stored.token) {
          setToken(stored.token);
          setUser(stored.user);
          setStatus('authenticated');
        } else {
          setToken(null);
          setUser(null);
          setStatus('unauthenticated');
        }
      } catch {
        if (!isMounted) return;
        setToken(null);
        setUser(null);
        setStatus('unauthenticated');
      }
    }

    void hydrateSession();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedListener(async () => {
      await clearSession();
      setToken(null);
      setUser(null);
      setStatus('unauthenticated');
    });

    return () => {
      setUnauthorizedListener(null);
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      isAuthenticated: status === 'authenticated',
      token,
      user,
      signIn,
      signOut,
      refreshSession,
    }),
    [status, token, user, signIn, signOut, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
