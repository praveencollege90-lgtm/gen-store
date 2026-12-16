import { useCallback, useEffect, useState } from 'react';
import { ApiError, errorMessage } from '../lib/api';

/**
 * Loads something for a page and keeps track of loading and errors. Runs
 * again when `deps` change, ignoring answers that arrive too late. While it
 * reloads, `data` keeps the previous result.
 */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data: T | null; error: string; status: number; loading: boolean }>({
    data: null,
    error: '',
    status: 200,
    loading: true,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stale = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    load().then(
      (data) => !stale && setState({ data, error: '', status: 200, loading: false }),
      (err) =>
        !stale &&
        setState({
          data: null,
          error: errorMessage(err),
          status: err instanceof ApiError ? err.status : 0,
          loading: false,
        })
    );
    return () => {
      stale = true;
    };
    // `load` is a new function on every render; `deps` says when it matters.
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload };
}
