import { useState, useEffect } from 'react';

/**
 * Debounce hook.
 * Returns a debounced version of `value` that only updates
 * after `delay` ms have passed without `value` changing.
 *
 * @param {any}    value - value to debounce
 * @param {number} delay - debounce delay in ms
 */
export function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}
