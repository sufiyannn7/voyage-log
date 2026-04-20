import { useState, useEffect } from 'react';

/**
 * useDebounce — delays updating a value until after the user stops typing.
 * @param {any}    value
 * @param {number} delay — milliseconds (default 350)
 */
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // clear on each change
  }, [value, delay]);

  return debounced;
}
