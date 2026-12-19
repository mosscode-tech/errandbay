import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const TOKEN_STORAGE_KEY = 'errandbay_auth_token';
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const persistToken = useCallback((nextToken) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    setToken(nextToken || '');
  }, []);

  const logout = useCallback(() => {
    persistToken('');
    setUser(null);
    setLoading(false);
  }, [persistToken]);

  const refreshMe = useCallback(
    async (activeToken) => {
      const targetToken = activeToken ?? token;
      if (!targetToken) {
        setUser(null);
        setLoading(false);
        return null;
      }

      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${targetToken}` },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.user) {
          throw new Error(data.error || 'Session expired');
        }
        setUser(data.user);
        return data.user;
      } catch {
        persistToken('');
        setUser(null);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [token, persistToken]
  );

  useEffect(() => {
    if (token) {
      refreshMe(token);
    } else {
      setUser(null);
      setLoading(false);
    }
  }, [token, refreshMe]);

  const register = useCallback(
    async ({ fullName, phone, email = '', password }) => {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          email: email?.trim() || undefined,
          password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      persistToken(data.token);
      setUser(data.user);
      return data.user;
    },
    [persistToken]
  );

  const login = useCallback(
    async ({ identifier, phone, email, password }) => {
      const rawLogin = String(phone || identifier || email || '').trim();
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: rawLogin,
          password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Invalid credentials');
      }
      persistToken(data.token);
      setUser(data.user);
      return data.user;
    },
    [persistToken]
  );

  const value = useMemo(() => {
    const role = user?.role || null;
    const isAdmin = role === 'admin';
    const isStaff = role === 'staff';
    const isStaffOrAdmin = isAdmin || isStaff;
    const isClient = role === 'client';

    return {
      token,
      user,
      role,
      loading,
      isAuthenticated: Boolean(token && user),
      isAdmin,
      isStaff,
      isStaffOrAdmin,
      isClient,
      login,
      register,
      logout,
      refreshMe,
    };
  }, [token, user, loading, login, register, logout, refreshMe]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}