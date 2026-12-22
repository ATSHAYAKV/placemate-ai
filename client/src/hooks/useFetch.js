import { useCallback, useEffect, useState } from 'react';
import { readApiError } from '../services/api.js';

// Loads data when the page opens and again whenever `key` changes.
// The previous data stays visible while new data is loading.
export function useFetch(load, key = '') {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [reloads, setReloads] = useState(0);

  useEffect(() => {
    let isCurrent = true; // ignore the answer if a newer request has started
    setState((current) => ({ ...current, error: null, loading: true }));
    load()
      .then((data) => isCurrent && setState({ data, error: null, loading: false }))
      .catch((error) => isCurrent && setState({ data: null, error: readApiError(error), loading: false }));
    return () => { isCurrent = false; };
    // `load` is a new function on every render, so `key` decides when to load again.
  }, [key, reloads]);

  const reload = useCallback(() => setReloads((count) => count + 1), []);
  const setData = useCallback((data) => setState((current) => ({ ...current, data })), []);
  return { ...state, reload, setData };
}
