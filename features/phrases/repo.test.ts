import { describe, expect, it } from 'vitest';
import { splitByMarkers } from './highlight';
import { listTrainingPhrases } from './repo';

describe('frazy do treningu', () => {
  it('udostępnia 60 zatwierdzonych fraz z konstrukcjami', async () => {
    expect(await listTrainingPhrases()).toHaveLength(60);
  });

  it('w każdym zdaniu wyróżnia wszystkie części konstrukcji i nie zmienia treści', async () => {
    for (const phrase of await listTrainingPhrases()) {
      const segments = splitByMarkers(phrase.en, phrase.construction.markers);
      expect(segments.map((s) => s.text).join(''), phrase.publicId).toBe(phrase.en);
      expect(
        segments.filter((s) => s.marked).length,
        phrase.publicId
      ).toBeGreaterThanOrEqual(phrase.construction.markers.length);
    }
  });
});
