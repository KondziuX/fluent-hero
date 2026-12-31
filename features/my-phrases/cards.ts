/** Zamienia własne frazy na karty obecnych fiszek. */
import type { CardPhrase } from '@/features/training/flashcard';
import type { OwnPhrase } from './model';

type Construction = { id: string; pattern: string; pl: string; markers: string[] };

export function toCards(
  phrases: readonly OwnPhrase[],
  constructions: readonly Construction[]
): (CardPhrase & { constructionId: string })[] {
  return phrases.map((phrase) => ({
    publicId: phrase.id,
    situation: phrase.situation,
    pl: phrase.pl,
    en: phrase.en,
    alternatives: [],
    construction: constructions.find((c) => c.id === phrase.constructionId) ?? null,
    // Bez konstrukcji każda fraza liczy się jako osobna przy losowaniu.
    constructionId: phrase.constructionId ?? phrase.id,
  }));
}
