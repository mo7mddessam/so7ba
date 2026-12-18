import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi, usersApi, tokenStore, setApiHandlers } from '../api/index.js';

const AuthContext = createContext(null);

function tokenExpiry(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [booting, setBooting] = useState(Boolean(tokenStore.get()));
  const timer = useRef(null);

  const clearSession = useCallback(() => {
    tokenStore.clear();
    setUser(null);
    setAvatarUrl(null);
    window.clearTimeout(timer.current);
  }, []);

  const scheduleExpiry = useCallback((token) => {
    window.clearTimeout(timer.current);
    const exp = tokenExpiry(token);
    if (!exp) return;
    const ms = Math.min(exp - Date.now(), 2_147_000_000);
    timer.current = window.setTimeout(() => {
      clearSession();
      navigate('/login', { replace: true });
    }, Math.max(ms, 0));
  }, [clearSession, navigate]);

  // Global API handlers: 401 → /login, 403 unverified → /verify-email
  useEffect(() => {
    setApiHandlers({
      onUnauthorized: () => {
        clearSession();
        navigate('/login', { replace: true });
      },
      onUnverified: () => navigate('/verify-email', { replace: true }),
    });
  }, [clearSession, navigate]);

  const loadProfile = useCallback(async () => {
    const me = await usersApi.me();
    setUser(me);
    usersApi.avatar().then((a) => setAvatarUrl(a?.url ?? null)).catch(() => {});
    return me;
  }, []);

  useEffect(() => {
    const token = tokenStore.get();
    if (!token) { setBooting(false); return; }
    scheduleExpiry(token);
    loadProfile().catch(() => {}).finally(() => setBooting(false));
    return () => window.clearTimeout(timer.current);
  }, [loadProfile, scheduleExpiry]);

  const completeLogin = useCallback(async ({ token }) => {
    tokenStore.set(token);
    scheduleExpiry(token);
    return loadProfile();
  }, [loadProfile, scheduleExpiry]);

  const login = useCallback(async (email, password) => {
    const res = await authApi.login({ email, password });
    return completeLogin(res);
  }, [completeLogin]);

  const loginWithGoogle = useCallback(async (idToken) => {
    const res = await authApi.google(idToken);
    return completeLogin(res);
  }, [completeLogin]);

  const logout = useCallback(() => {
    clearSession();
    navigate('/login', { replace: true });
  }, [clearSession, navigate]);

  const value = useMemo(() => ({
    user, setUser, avatarUrl, setAvatarUrl, booting, login, loginWithGoogle, logout, refreshUser: loadProfile,
    isAuthenticated: Boolean(user),
  }), [user, avatarUrl, booting, login, loginWithGoogle, logout, loadProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
