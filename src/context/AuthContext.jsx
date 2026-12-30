import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

const AuthContext = createContext(null);

const TOKEN_STORAGE_KEY = 'errandbay_auth_token';
const API_URL = (import.meta.env.VITE_API_URL ||
  'https://api.errandbay.co.ke'
  //  'http://localhost:5000'
  ).replace(/\/$/, '');

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));
  const requestIdRef = useRef(0);

  const persistToken = useCallback((nextToken) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    setToken(nextToken || '');
  }, []);

  const logout = useCallback(() => {
    requestIdRef.current += 1;
    persistToken('');
    setUser(null);
    setLoading(false);
  }, [persistToken]);

  const refreshMe = useCallback(
    async (activeToken, { signal } = {}) => {
      const targetToken = activeToken ?? token;
      const requestId = ++requestIdRef.current;

      if (!targetToken) {
        setUser(null);
        setLoading(false);
        return null;
      }

      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${targetToken}` },
          signal,
        });
        const data = await res.json().catch(() => ({}));

        if (requestId !== requestIdRef.current) return null;

        if (res.status === 401 || res.status === 403) {
          persistToken('');
          setUser(null);
          return null;
        }

        if (!res.ok || !data.user) {
          throw new Error(data.error || 'Failed to restore session');
        }

        setUser(data.user);
        return data.user;
      } catch (err) {
        if (err?.name === 'AbortError' || requestId !== requestIdRef.current) {
          return null;
        }
        setUser(null);
        return null;
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [token, persistToken]
  );

  useEffect(() => {
    if (!token) {
      requestIdRef.current += 1;
      setUser(null);
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    refreshMe(token, { signal: controller.signal });
    return () => controller.abort();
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
        const error = new Error(data.error || 'Registration failed');
        error.status = res.status;
        throw error;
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
        const error = new Error(data.error || 'Invalid credentials');
        error.status = res.status;
        throw error;
      }
      persistToken(data.token);
      setUser(data.user);
      return data.user;
    },
    [persistToken]
  );

  const updateProfile = useCallback(
    async ({ fullName, phone, email }) => {
      const res = await fetch(`${API_URL}/api/auth/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...(fullName !== undefined ? { fullName } : {}),
          ...(phone !== undefined ? { phone } : {}),
          ...(email !== undefined ? { email } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const error = new Error(data.error || 'Failed to update profile');
        error.status = res.status;
        throw error;
      }
      if (data.token) persistToken(data.token);
      setUser(data.user);
      return data.user;
    },
    [token, persistToken]
  );

  const changePassword = useCallback(
    async ({ currentPassword, newPassword }) => {
      const res = await fetch(`${API_URL}/api/auth/me/password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const error = new Error(data.error || 'Failed to update password');
        error.status = res.status;
        throw error;
      }
      if (data.token) persistToken(data.token);
      if (data.user) setUser(data.user);
      return data;
    },
    [token, persistToken]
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
      registerClient: register,
      logout,
      refreshMe,
      updateProfile,
      changePassword,
    };
  }, [token, user, loading, login, register, logout, refreshMe, updateProfile, changePassword]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}