import { useCallback, useEffect, useRef, useState } from 'react';

/** Runs an async loader, exposing {data, loading, error, reload, setData}. */
export function useAsync(loader, deps = [], { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const alive = useRef(true);
  const seq = useRef(0);

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const run = useCallback(async () => {
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await loader();
      if (alive.current && id === seq.current) setState({ data, loading: false, error: null });
    } catch (e) {
      if (alive.current && id === seq.current) setState((s) => ({ ...s, loading: false, error: e }));
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (enabled) run(); else setState({ data: null, loading: false, error: null }); }, [run, enabled]);

  const setData = useCallback((updater) => {
    setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater }));
  }, []);

  return { ...state, reload: run, setData };
}
