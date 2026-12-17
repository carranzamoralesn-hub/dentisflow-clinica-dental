import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AuthStatus, AuthUser, LoginPayload, RegisterPayload } from '../types/auth';

interface AuthActionResult {
  ok: boolean;
  user?: AuthUser;
  errorCode?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  authStatus: AuthStatus;
  statusLoaded: boolean;
  register: (payload: RegisterPayload) => Promise<AuthActionResult>;
  login: (payload: LoginPayload) => Promise<AuthActionResult>;
  enterAsGuest: (guestName?: string) => AuthUser;
  logout: () => Promise<void>;
  refreshAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Keep bearer token exclusively in React memory (never persisted in localStorage/sessionStorage)
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    doctorClaimRequired: true,
    hasDoctorCodeConfigured: false,
  });
  const [statusLoaded, setStatusLoaded] = useState(false);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      if (res.ok) {
        const data = (await res.json()) as AuthStatus;
        setAuthStatus({
          doctorClaimRequired: Boolean(data.doctorClaimRequired),
          hasDoctorCodeConfigured: Boolean(data.hasDoctorCodeConfigured),
        });
      }
    } catch {
      // Keep safe defaults on network glitch
    } finally {
      setStatusLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshAuthStatus();
  }, [refreshAuthStatus]);

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as { token?: string; user?: AuthUser; code?: string };
        if (!res.ok || !data.token || !data.user) {
          return { ok: false, errorCode: data.code || 'INVALID_INPUT' };
        }
        setToken(data.token);
        setUser(data.user);
        await refreshAuthStatus();
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, errorCode: 'NETWORK_ERROR' };
      }
    },
    [refreshAuthStatus]
  );

  const login = useCallback(async (payload: LoginPayload): Promise<AuthActionResult> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { token?: string; user?: AuthUser; code?: string };
      if (!res.ok || !data.token || !data.user) {
        return { ok: false, errorCode: data.code || 'INVALID_CREDENTIALS' };
      }
      setToken(data.token);
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, errorCode: 'NETWORK_ERROR' };
    }
  }, []);

  const enterAsGuest = useCallback((guestName?: string): AuthUser => {
    const guestUser: AuthUser = {
      id: 'guest-visitor',
      fullName: guestName?.trim() || 'Paciente Invitado',
      email: '',
      role: 'patient',
      dni: 'INV-DEMO',
      phone: '',
      patientId: 'pat-guest-visitor',
      createdAt: new Date().toISOString(),
      isGuest: true,
    };
    setToken(null);
    setUser(guestUser);
    return guestUser;
  }, []);

  const logout = useCallback(async () => {
    const activeToken = token;
    setToken(null);
    setUser(null);
    if (activeToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${activeToken}`,
          },
        });
      } catch {
        // Ignore network errors during logout cleanup
      }
    }
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        authStatus,
        statusLoaded,
        register,
        login,
        enterAsGuest,
        logout,
        refreshAuthStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
