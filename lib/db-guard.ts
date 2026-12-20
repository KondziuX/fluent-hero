/**
 * Straż środowiska bazy danych.
 *
 * Czysta funkcja (bez odczytu process.env i bez połączeń), dzięki czemu da się ją testować.
 * Skrypty i serwer deweloperski odmawiają pracy, jeśli endpoint z DATABASE_URL
 * nie znajduje się na liście dozwolonych (ALLOWED_DB_HOSTS).
 *
 * Uwaga: komunikaty nigdy nie zawierają pełnego adresu ani hasła.
 */

export type DbGuardResult =
  | { ok: true; endpoint: string }
  | { ok: false; reason: string };

/** Zwraca identyfikator endpointu Neon (np. "ep-xxx-yyy-123") albo null, gdy URL jest nieprawidłowy. */
export function getDbEndpointId(databaseUrl: string | undefined): string | null {
  if (!databaseUrl) return null;
  try {
    const host = new URL(databaseUrl.trim()).hostname.toLowerCase();
    if (!host) return null;
    const firstLabel = host.split('.')[0];
    // Pooler ma ten sam endpoint z sufiksem "-pooler".
    return firstLabel.replace(/-pooler$/, '');
  } catch {
    return null;
  }
}

/** Parsuje listę rozdzieloną przecinkami ("ep-a, ep-b") do znormalizowanych identyfikatorów. */
export function parseAllowedEndpoints(allowed: string | undefined): string[] {
  if (!allowed) return [];
  return allowed
    .split(',')
    .map((entry) => entry.trim().toLowerCase().replace(/-pooler$/, ''))
    .filter((entry) => entry.length > 0);
}

export function checkDatabaseTarget(
  databaseUrl: string | undefined,
  allowedEndpoints: string | undefined
): DbGuardResult {
  const allowed = parseAllowedEndpoints(allowedEndpoints);
  if (allowed.length === 0) {
    return {
      ok: false,
      reason:
        'Brak ALLOWED_DB_HOSTS. Dodaj do .env.local identyfikator endpointu bazy testowej (dev-2.0), np. ALLOWED_DB_HOSTS=ep-xxxx-xxxx-123456.',
    };
  }

  const endpoint = getDbEndpointId(databaseUrl);
  if (!endpoint) {
    return {
      ok: false,
      reason: 'DATABASE_URL jest pusty albo nieprawidłowy.',
    };
  }

  if (!allowed.includes(endpoint)) {
    return {
      ok: false,
      reason: `Endpoint bazy "${endpoint}" nie znajduje się na liście ALLOWED_DB_HOSTS. Operacja przerwana, żeby nie dotknąć niewłaściwej bazy.`,
    };
  }

  return { ok: true, endpoint };
}
