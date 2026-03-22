import { useEffect, useRef } from 'react';

/**
 * Auto-refresh hook.
 * Calls `callback` every `intervalMs` milliseconds when `enabled` is true.
 * Properly cleans up the interval on disable or unmount.
 *
 * @param {Function} callback    - stable function to call on each tick
 * @param {boolean}  enabled     - whether polling is active
 * @param {number}   intervalMs  - poll interval in ms (default: 30 000)
 */
export function useAutoRefresh(callback, enabled, intervalMs = 30_000) {
  const callbackRef = useRef(callback);

  // Keep latest callback without restarting the interval
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const id = setInterval(() => {
      callbackRef.current();
    }, intervalMs);

    return () => clearInterval(id);
  }, [enabled, intervalMs]);
}
