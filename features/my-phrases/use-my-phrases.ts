'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import type { OwnPhrase, Result } from './model';
import { loadPhrases, parseStored, savePhrases, storageKey } from './storage';

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function readRaw(userId: string): string | null {
  try {
    return window.localStorage.getItem(storageKey(userId));
  } catch {
    return null;
  }
}

const SAVE_ERROR = 'Nie udało się zapisać. Pamięć przeglądarki jest pełna lub zablokowana.';

/** `userId` pochodzi z `auth()` i rozdziela zapisy na tym urządzeniu. */
export function useMyPhrases(userId: string) {
  const raw = useSyncExternalStore(subscribe, () => readRaw(userId), () => null);
  const loaded = useMemo(() => parseStored(raw), [raw]);
  const [error, setError] = useState<string | null>(null);

  /** Operacja zawsze na świeżym zapisie, żeby druga karta nie zgubiła zmian. */
  function apply(operation: (phrases: OwnPhrase[]) => Result): boolean {
    let message: string | null = SAVE_ERROR;
    try {
      const current = loadPhrases(window.localStorage, userId);
      if (current.ok) {
        const result = operation(current.phrases);
        if (!result.ok) message = result.error;
        else if (savePhrases(window.localStorage, userId, result.phrases)) message = null;
      }
    } catch {
      // Dostęp do pamięci zablokowany — zostaje SAVE_ERROR.
    }
    setError(message);
    listeners.forEach((listener) => listener());
    return message === null;
  }

  return { loaded, raw, error, clearError: () => setError(null), apply };
}
