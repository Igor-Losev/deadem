import { useRef, useSyncExternalStore } from 'react';

export function createStore(initial) {
  const listeners = new Set();

  let current = initial;

  return {
    getCurrent: () => current,
    setCurrent: (value) => {
      if (value === current) {
        return;
      }

      current = value;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);

      return () => listeners.delete(listener);
    }
  };
}

export function useStore(store, active = true) {
  const frozenRef = useRef(store.getCurrent());

  const value = useSyncExternalStore(
    store.subscribe,
    active ? store.getCurrent : () => frozenRef.current
  );

  if (active) {
    frozenRef.current = value;
  }

  return value;
}
