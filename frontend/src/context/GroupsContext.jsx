import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { groupsApi } from '../api/index.js';
import { useAuth } from './AuthContext.jsx';

const GroupsContext = createContext(null);
const KEY = 'sohba_active_group';

export function GroupsProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeId, setActiveIdState] = useState(() => {
    try { return localStorage.getItem(KEY); } catch { return null; }
  });

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setGroups(await groupsApi.list());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) reload();
    else setGroups([]);
  }, [isAuthenticated, reload]);

  const setActiveId = useCallback((id) => {
    setActiveIdState(id);
    try { localStorage.setItem(KEY, id); } catch { /* ignore */ }
  }, []);

  const active = useMemo(
    () => groups.find((g) => g.id === activeId) || groups[0] || null,
    [groups, activeId]
  );

  const value = useMemo(
    () => ({ groups, loading, error, reload, active, setActiveId }),
    [groups, loading, error, reload, active, setActiveId]
  );
  return <GroupsContext.Provider value={value}>{children}</GroupsContext.Provider>;
}

export const useGroups = () => useContext(GroupsContext);
