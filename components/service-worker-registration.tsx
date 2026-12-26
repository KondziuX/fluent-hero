'use client';

import { useEffect } from 'react';

/** Rejestracja tylko w buildzie produkcyjnym — w dev pliki /_next/static nie są niezmienne. */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .catch((error: unknown) => console.error('Nie udało się zarejestrować service workera', error));
  }, []);

  return null;
}
