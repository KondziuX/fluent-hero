/**
 * Lokalny zapis własnych fraz, osobny klucz dla każdego konta. To rozdzielenie, nie
 * zabezpieczenie: dane są czytelne dla każdego, kto ma dostęp do tej przeglądarki.
 * Docelowo Neon (odłożone). Uszkodzonego zapisu nigdy nie nadpisujemy.
 */
import { z } from 'zod';
import { ownPhraseSchema, type OwnPhrase } from './model';

export type Store = Pick<Storage, 'getItem' | 'setItem'>;

export const storageKey = (userId: string) => `fluent-hero:my-phrases:${userId}`;

const fileSchema = z.object({ version: z.literal(1), phrases: z.array(ownPhraseSchema) });

export type Loaded = { ok: true; phrases: OwnPhrase[] } | { ok: false };

export function parseStored(raw: string | null): Loaded {
  if (raw === null) return { ok: true, phrases: [] };
  try {
    const parsed = fileSchema.safeParse(JSON.parse(raw));
    return parsed.success ? { ok: true, phrases: parsed.data.phrases } : { ok: false };
  } catch {
    return { ok: false };
  }
}

export function loadPhrases(store: Store, userId: string): Loaded {
  return parseStored(store.getItem(storageKey(userId)));
}

export function savePhrases(store: Store, userId: string, phrases: readonly OwnPhrase[]): boolean {
  try {
    if (!loadPhrases(store, userId).ok) return false;
    store.setItem(storageKey(userId), JSON.stringify({ version: 1, phrases }));
    return true;
  } catch {
    return false;
  }
}
