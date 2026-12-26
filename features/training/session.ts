/**
 * Silnik sesji fiszek — czyste funkcje, bez interfejsu i bez bazy.
 * Trudna fraza („Jeszcze nie”) wraca po 3–5 kartach, najwyżej dwa razy.
 * Harmonogram dzienny 1/3/7/14/30 (SRS) dojdzie razem z trwałym zapisem.
 */

export const SESSION_SIZE = 10;
export const MAX_RETURNS = 2;
export const RETURN_GAP = { min: 3, max: 5 } as const;

export type Rating = 'known' | 'not-yet';

export type SessionState = {
  /** ID fraz do pokazania; pierwsza jest bieżąca. */
  queue: string[];
  size: number;
  returns: Record<string, number>;
  known: string[];
  /** Frazy, które wyczerpały powroty i nadal sprawiają kłopot. */
  difficult: string[];
  shown: number;
};

type Random = () => number;

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Losuje frazy, unikając powtórzenia konstrukcji, dopóki to możliwe. */
export function selectPhrases<T extends { constructionId: string }>(
  phrases: readonly T[],
  size: number = SESSION_SIZE,
  random: Random = Math.random
): T[] {
  const pool = shuffle(phrases, random);
  const seen = new Set<string>();
  const unique: T[] = [];
  const repeated: T[] = [];
  for (const phrase of pool) {
    (seen.has(phrase.constructionId) ? repeated : unique).push(phrase);
    seen.add(phrase.constructionId);
  }
  return [...unique, ...repeated].slice(0, size);
}

export function createSession(ids: readonly string[]): SessionState {
  return { queue: [...ids], size: ids.length, returns: {}, known: [], difficult: [], shown: 0 };
}

export function rate(state: SessionState, rating: Rating, random: Random = Math.random): SessionState {
  const [current, ...rest] = state.queue;
  if (current === undefined) return state;
  const next = { ...state, queue: rest, shown: state.shown + 1 };

  if (rating === 'known') return { ...next, known: [...state.known, current] };

  const returns = state.returns[current] ?? 0;
  if (returns >= MAX_RETURNS) return { ...next, difficult: [...state.difficult, current] };

  const gap = RETURN_GAP.min + Math.floor(random() * (RETURN_GAP.max - RETURN_GAP.min + 1));
  // Gdy w kolejce zostało mniej kart niż odstęp, fraza idzie na koniec.
  const queue = [...rest.slice(0, gap), current, ...rest.slice(gap)];
  return { ...next, queue, returns: { ...state.returns, [current]: returns + 1 } };
}
