/**
 * Losowanie kart z uwzględnieniem priorytetów. To tylko losowanie: nie ma historii nauki,
 * więc nie jest to SRS ani dobór „nowych” fraz.
 */
import { SESSION_SIZE, selectPhrases } from '@/features/training/session';
import { isActive, type Preferences } from './preferences';

type Item = { categoryId: string; constructionId: string };

export const priorityQuota = (share: number, size: number = SESSION_SIZE) =>
  Math.round((size * share) / 100);

export function selectForSession<T extends Item>(
  phrases: readonly T[],
  preferences: Preferences,
  size: number = SESSION_SIZE,
  random: () => number = Math.random
): T[] {
  if (!isActive(preferences)) return selectPhrases(phrases, size, random);

  const chosen = new Set<string>(preferences.priorities);
  const total = Math.min(size, phrases.length);
  const priorityAvailable = phrases.filter((p) => chosen.has(p.categoryId)).length;
  const restAvailable = phrases.length - priorityAvailable;

  // Gdy w jednej grupie brakuje fraz, sesję uzupełnia druga.
  let priorityCount = Math.min(priorityQuota(preferences.share, total), priorityAvailable);
  const restCount = Math.min(total - priorityCount, restAvailable);
  priorityCount = total - restCount;

  const pool = selectPhrases(phrases, phrases.length, random);
  const picked: T[] = [];
  const constructions = new Set<string>();
  const left = { priority: priorityCount, rest: restCount };
  const groupOf = (phrase: T) => (chosen.has(phrase.categoryId) ? 'priority' : 'rest');

  // Najpierw różne konstrukcje, potem — jeśli trzeba — powtórzone.
  for (const allowRepeated of [false, true]) {
    for (const phrase of pool) {
      const group = groupOf(phrase);
      if (left[group] === 0 || picked.includes(phrase)) continue;
      if (!allowRepeated && constructions.has(phrase.constructionId)) continue;
      picked.push(phrase);
      constructions.add(phrase.constructionId);
      left[group] -= 1;
    }
  }

  // Kolejność nie może zdradzać grupy.
  return selectPhrases(picked, picked.length, random);
}
