/**
 * Ograniczenie dostępu do aplikacji (aplikacja prywatna).
 *
 * Zasady:
 * - Gdy ALLOWED_USER_IDS zawiera ID kont Clerk, dostęp mają tylko one.
 * - Gdy lista jest pusta: w trybie deweloperskim aplikacja jest otwarta (żeby nie zablokować pracy),
 *   a w produkcyjnym dostęp jest ZABLOKOWANY (domyślnie odmawiamy).
 *
 * Czysta funkcja — nie czyta process.env, dzięki czemu jest testowalna i działa w middleware.
 */

export function parseAllowedUserIds(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((id) => id.trim())
    .filter((id) => id.length > 0);
}

export function isUserAllowed(
  userId: string,
  allowedUserIds: string | undefined,
  isProduction: boolean
): boolean {
  const allowed = parseAllowedUserIds(allowedUserIds);
  if (allowed.length === 0) {
    return !isProduction;
  }
  return allowed.includes(userId);
}
