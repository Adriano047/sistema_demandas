import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchMe, loginRequest } from '../api/auth.js';
import {
  clearStoredAuth,
  encodeBasicAuth,
  getStoredAuth,
  saveStoredAuth,
  setUnauthorizedHandler,
  updateStoredUser,
} from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredAuth().user);
  const [token, setToken] = useState(() => getStoredAuth().token);
  const [loading, setLoading] = useState(() => Boolean(getStoredAuth().token));

  const logout = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setUser(null);
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const stored = getStoredAuth();
    if (!stored.token) {
      setLoading(false);
      return undefined;
    }

    fetchMe(stored.token)
      .then((me) => {
        if (cancelled) return;
        setUser(me);
        setToken(stored.token);
        updateStoredUser(me);
      })
      .catch(() => {
        if (cancelled) return;
        clearStoredAuth();
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async ({ email, senha, persistent = true }) => {
    const loggedUser = await loginRequest({ email, senha });
    const generatedToken = encodeBasicAuth(email, senha);
    saveStoredAuth({ token: generatedToken, user: loggedUser, persistent });
    setToken(generatedToken);
    setUser(loggedUser);
    return loggedUser;
  }, []);

  const hasRole = useCallback(
    (...roles) => {
      if (!user?.role) return false;
      return roles.flat().includes(user.role);
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      hasRole,
    }),
    [user, token, loading, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
