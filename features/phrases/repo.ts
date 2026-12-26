/**
 * Źródło fraz dla interfejsu. Dziś: zatwierdzony plik JSON. W Etapie 5 zapytanie do Neon
 * z tym samym typem wyniku (i filtrem właściciela) — ekrany się nie zmienią.
 */
import constructionsFile from '@/content/constructions.json';
import batchFile from '@/content/phrases/batch-01.json';
import { phraseBatchSchema, type Phrase } from '@/lib/content-schema';

export type Construction = (typeof constructionsFile)[number];
export type TrainingPhrase = Phrase & { construction: Construction };

export async function listTrainingPhrases(): Promise<TrainingPhrase[]> {
  const batch = phraseBatchSchema.parse(batchFile);
  if (batch.status !== 'approved') return [];

  const constructions = new Map(constructionsFile.map((item) => [item.id, item]));
  return batch.phrases.map((phrase) => {
    const construction = constructions.get(phrase.constructionId);
    if (!construction) throw new Error(`Brak konstrukcji ${phrase.constructionId}`);
    return { ...phrase, construction };
  });
}
