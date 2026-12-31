import constructions from '@/content/constructions.json';

const patterns = new Map(constructions.map((item) => [item.id, item.pattern]));

export const hasConstruction = (id: string) => patterns.has(id);

/** Wzory konstrukcji do podpowiedzi, w kolejności podanych ID. */
export function patternsFor(ids: readonly string[]): string[] {
  return ids.flatMap((id) => patterns.get(id) ?? []);
}
