'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import { parsePreferences, storageKey, type Preferences } from './preferences';

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

function readRaw(userId: string): string | null {
  try {
    return window.localStorage.getItem(storageKey(userId));
  } catch {
    return null;
  }
}

export const readPreferences = (userId: string) => parsePreferences(readRaw(userId));

/** `userId` pochodzi z `auth()` na serwerze i służy tylko do rozdzielenia zapisów na urządzeniu. */
export function usePreferences(userId: string) {
  const raw = useSyncExternalStore(subscribe, () => readRaw(userId), () => null);
  const preferences = useMemo(() => parsePreferences(raw), [raw]);
  const [failed, setFailed] = useState(false);

  function save(next: Preferences) {
    try {
      window.localStorage.setItem(storageKey(userId), JSON.stringify(next));
      setFailed(false);
      listeners.forEach((listener) => listener());
    } catch {
      setFailed(true);
    }
  }

  return { preferences, save, failed };
}
