import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Generic async GraphQL hook.
 *
 * @param {Function} queryFn   - async function returning { data, errors }
 * @param {any}      variables - variables passed to queryFn (must be stable ref or primitive)
 * @param {object}   options
 * @param {boolean}  options.skip - skip the fetch (useful when deps not ready)
 *
 * Returns { data, loading, backgroundLoading, error, refetch }
 *
 * - `loading`           → true only on the very first fetch (no data yet)
 * - `backgroundLoading` → true on subsequent fetches (data already present)
 * - `refetch`           → stable callback to manually trigger a refetch
 *
 * Background-refetch guarantee (pagination):
 *   When variablesKey changes and we already have data (page/filter change OR
 *   auto-refresh), the fetch is treated as a background operation:
 *   • `loading`  stays false  → table keeps showing existing rows (no flash)
 *   • `backgroundLoading` becomes true → header spinner shows
 *   • Rows only swap out once the new data resolves successfully
 */
export function useGraphQL(queryFn, variables, { skip = false } = {}) {
  const [data, setData]                           = useState(null);
  const [loading, setLoading]                     = useState(!skip);
  const [backgroundLoading, setBackgroundLoading] = useState(false);
  const [error, setError]                         = useState(null);

  // Keep a stable serialised key for variables to avoid effect loops
  const variablesKey = JSON.stringify(variables);
  const isMountedRef = useRef(true);

  // Ref that tracks whether we have ever received data.
  // Using a ref (not state) means fetchData can read it synchronously
  // without needing it in the dependency array — avoids infinite loops
  // and eliminates the stale-closure risk that existed with `data === null`.
  const hasDataRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  const fetchData = useCallback(
    async (isBackground = false) => {
      if (skip) return;
      try {
        if (isBackground) {
          // Background fetch (auto-refresh OR page/filter change with data present):
          // Keep existing rows visible — only show the small spinner in the header.
          setBackgroundLoading(true);
        } else {
          // First-ever fetch: show full skeleton only if we have no data yet.
          // Using hasDataRef avoids the stale-closure bug that `data === null`
          // had inside the useCallback closure.
          if (!hasDataRef.current) {
            setLoading(true);
          }
          setBackgroundLoading(false);
        }
        setError(null);

        const result = await queryFn(variables ?? {});

        if (!isMountedRef.current) return;

        if (result.errors) {
          setError(result.errors[0]?.message ?? 'Unknown error');
        } else {
          hasDataRef.current = true;  // mark that we have data now
          setData(result.data);
        }
      } catch (err) {
        if (!isMountedRef.current) return;
        setError(err.message ?? 'Network error');
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
          setBackgroundLoading(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [queryFn, variablesKey, skip]
  );

  // Initial fetch + re-fetch on variable change (page / filter change).
  // Pass isBackground=true whenever we already have data so existing rows
  // are NEVER cleared during a page or filter change.
  useEffect(() => {
    if (skip) return;
    fetchData(hasDataRef.current); // true = keep rows, false = show skeleton
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variablesKey, skip]);

  const refetch = useCallback(() => fetchData(true), [fetchData]);

  return { data, loading, backgroundLoading, error, refetch };
}
