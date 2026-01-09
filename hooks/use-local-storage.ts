import { useCallback, useEffect, useState } from "react";

export const useLocalStorage = <T>(key: string, defaultValue: T) => {
  // Initialize state lazily from localStorage
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return defaultValue;
    try {
      const stored = window.localStorage.getItem(key);
      if (stored) {
        return JSON.parse(stored) as T;
      }
    } catch {
      // Ignore parse errors
    }
    return defaultValue;
  });

  // Sync to localStorage when value changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  // Stable setter that prevents unnecessary updates
  const setStoredValue = useCallback((newValue: T | ((prev: T) => T)) => {
    setValue((prev) => {
      const nextValue = typeof newValue === "function" 
        ? (newValue as (prev: T) => T)(prev) 
        : newValue;
      return nextValue;
    });
  }, []);

  return [value, setStoredValue] as const;
};

