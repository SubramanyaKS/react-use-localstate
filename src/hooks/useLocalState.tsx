import { useState, useEffect, useCallback, useRef, Dispatch, SetStateAction } from 'react';

const SAME_TAB_EVENT = 'react-use-localstate:change';

interface SameTabEventDetail {
  key: string;
  removed?: boolean;
  value?: unknown;
}

function resolveInitialValue<T>(initialValue: T | (() => T)): T {
  return typeof initialValue === 'function'
    ? (initialValue as () => T)()
    : initialValue;
}

function handleStorageError(key: string, operation: string, error: unknown): void {
  if (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' || error.code === 22)
  ) {
    console.warn(`[useLocalState] localStorage quota exceeded for key "${key}"`);
  } else {
    console.warn(`[useLocalState] ${operation} failed for key "${key}":`, error);
  }
}

function safeJsonParse<T>(item: string): T {
  try {
    return JSON.parse(item) as T;
  } catch {
    return item as T;
  }
}

export function useLocalState<T>(
  key: string,
  initialValue: T | (() => T)
): [T, Dispatch<SetStateAction<T>>, () => void] {
  const initialValueRef = useRef(initialValue);
  initialValueRef.current = initialValue;

  const readStoredValue = useCallback(
    (targetKey: string): { found: boolean; value: T } => {
      if (typeof window === 'undefined') {
        return { found: false, value: resolveInitialValue(initialValueRef.current) };
      }

      try {
        const item = window.localStorage.getItem(targetKey);
        if (item !== null) {
          return { found: true, value: safeJsonParse<T>(item) };
        }
      } catch (error) {
        handleStorageError(targetKey, 'reading localStorage', error);
      }

      return { found: false, value: resolveInitialValue(initialValueRef.current) };
    },
    []
  );

  const [state, setState] = useState<T>(() => readStoredValue(key).value);
  const stateRef = useRef(state);
  stateRef.current = state;

  // On mount or key change: load existing stored value if present, otherwise seed storage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const existing = window.localStorage.getItem(key);
      if (existing !== null) {
        const parsed = safeJsonParse<T>(existing);
        stateRef.current = parsed;
        setState(parsed);
      } else {
        window.localStorage.setItem(key, JSON.stringify(stateRef.current));
      }
    } catch (error) {
      handleStorageError(key, 'syncing localStorage', error);
    }
  }, [key]);

  // Memoized setter that persists directly and broadcasts to same-tab hooks
  const setValue: Dispatch<SetStateAction<T>> = useCallback(
    (valueOrUpdater) => {
      setState((prev) => {
        const nextValue =
          typeof valueOrUpdater === 'function'
            ? (valueOrUpdater as (prevState: T) => T)(prev)
            : valueOrUpdater;

        stateRef.current = nextValue;

        if (typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(key, JSON.stringify(nextValue));
            window.dispatchEvent(
              new CustomEvent<SameTabEventDetail>(SAME_TAB_EVENT, {
                detail: { key, value: nextValue },
              })
            );
          } catch (error) {
            handleStorageError(key, 'writing to localStorage', error);
          }
        }

        return nextValue;
      });
    },
    [key]
  );

  // Memoized clearState that removes the key and resets to initialValue
  const clearState = useCallback(() => {
    if (typeof window === 'undefined') return;

    try {
      window.localStorage.removeItem(key);
      const resetValue = resolveInitialValue(initialValueRef.current);
      stateRef.current = resetValue;
      setState(resetValue);
      window.dispatchEvent(
        new CustomEvent<SameTabEventDetail>(SAME_TAB_EVENT, {
          detail: { key, removed: true, value: resetValue },
        })
      );
    } catch (error) {
      handleStorageError(key, 'clearing localStorage', error);
    }
  }, [key]);

  // Sync across browser tabs (storage event) and across components in the same tab
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key !== key) return;
      if (e.newValue === null) return;
      const parsed = safeJsonParse<T>(e.newValue);
      stateRef.current = parsed;
      setState(parsed);
    };

    const handleSameTabChange = (e: Event) => {
      const detail = (e as CustomEvent<SameTabEventDetail>).detail;
      if (!detail || detail.key !== key) return;
      const next = detail.value as T;
      stateRef.current = next;
      setState(next);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener(SAME_TAB_EVENT, handleSameTabChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener(SAME_TAB_EVENT, handleSameTabChange);
    };
  }, [key]);

  return [state, setValue, clearState];
}
