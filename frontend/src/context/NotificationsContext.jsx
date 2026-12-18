import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { notificationsApi } from '../api/index.js';
import { useAuth } from './AuthContext.jsx';

const Ctx = createContext(null);

export function NotificationsProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationsApi.list();
      setItems(res.items || []);
      setUnread(res.unread || 0);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) { setItems([]); setUnread(0); return undefined; }
    reload();
    const id = window.setInterval(reload, 60_000);
    return () => window.clearInterval(id);
  }, [isAuthenticated, reload]);

  const markRead = useCallback(async (id) => {
    setItems((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
    try { await notificationsApi.read(id); } catch { reload(); }
  }, [reload]);

  const markAll = useCallback(async () => {
    setItems((l) => l.map((n) => ({ ...n, read: true })));
    setUnread(0);
    try { await notificationsApi.readAll(); } catch { reload(); }
  }, [reload]);

  const value = useMemo(
    () => ({ items, unread, loading, error, reload, markRead, markAll }),
    [items, unread, loading, error, reload, markRead, markAll]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useNotifications = () => useContext(Ctx);
