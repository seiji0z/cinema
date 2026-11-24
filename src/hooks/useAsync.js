import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Executes an async producer function with loading/error state and AbortSignal support.
 * Starts with loading = true when enabled so skeletons show immediately on first paint.
 * @template T
 * @param {(signal: AbortSignal) => Promise<T>} asyncFn
 * @param {any[]} [deps=[]]
 * @param {{ keepPreviousData?: boolean, enabled?: boolean }} [options={}]
 * @returns {{ data: T | null, loading: boolean, error: Error | null, reload: () => void }}
 */
export function useAsync(asyncFn, deps = [], { keepPreviousData = false, enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  const abortControllerRef = useRef(null);

  const reload = useCallback(() => {
    setReloadTrigger((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setError(null);
    if (!keepPreviousData) {
      setData(null);
    }

    asyncFn(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err);
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadTrigger, enabled]);

  return { data, loading, error, reload };
}

export default useAsync;
