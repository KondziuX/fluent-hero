import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATEGORY_IDS, phraseBatchSchema } from './content-schema';

const read = (path: string) =>
  readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const raw: unknown = JSON.parse(read('content/phrases/batch-01.json'));
const { phrases } = phraseBatchSchema.parse(raw);

/** Zdanie podstawowe musi naprawdę używać swojej konstrukcji. */
const MARKERS: Record<string, RegExp> = {
  'CN-01': /\bI think\b.*\bbecause\b/i,
  'CN-02': /\bI'd say\b/i,
  'CN-03': /\bthe thing is\b/i,
  'CN-04': /\bwhat I mean is\b/i,
  'CN-05': /\bmain reason is that\b/i,
  'CN-06': /\btake\b.*\bfor example\b/i,
  'CN-07': /that's a good point, but/i,
  'CN-08': /I see what you mean, but/i,
  'CN-09': /I'm not so sure/i,
  'CN-10': /I'm with \w+ on/i,
  'CN-11': /that might be true, but at the same time/i,
  'CN-12': /\bdepends on\b/i,
  'CN-13': /\bdo you mean by\b/i,
  'CN-14': /\bhow come\b/i,
  'CN-15': /\bso what you're saying is\b/i,
  'CN-16': /\bwhat (was|were)\b.*\blike\b/i,
  'CN-17': /\bthat sounds\b/i,
  'CN-18': /\bspeaking of\b/i,
  'CN-19': /\bused to\b/i,
  'CN-20': /\bended up \w+ing\b/i,
  'CN-21': /\bI was (just )?about to\b.*\bwhen\b/i,
  'CN-22': /\bI've been \w+ing\b.*\bfor\b/i,
  'CN-23': /\bI'm thinking of \w+ing\b/i,
  'CN-24': /\bI'd rather\b.*\bthan\b/i,
  'CN-25': /\bI'm more into\b/i,
  'CN-26': /\bwhy don't we\b/i,
  'CN-27': /\bwould it work if\b/i,
  'CN-28': /\bI'm having trouble \w+ing\b/i,
  'CN-29': /\bif I were you, I'd\b/i,
  'CN-30': /\bif I had\b.*\bI'd\b/i,
};

describe('partia 01', () => {
  it('ma 60 fraz o kolejnych ID', () => {
    expect(phrases.map((p) => p.publicId)).toEqual(
      Array.from({ length: 60 }, (_, i) => `PH-${String(i + 1).padStart(4, '0')}`)
    );
  });

  it('używa wszystkich 30 konstrukcji, każdej w dwóch różnych sytuacjach', () => {
    for (const id of Object.keys(MARKERS)) {
      const group = phrases.filter((p) => p.constructionId === id);
      expect(group, id).toHaveLength(2);
      expect(new Set(group.map((p) => p.situation)).size, id).toBe(2);
    }
  });

  it('każde zdanie podstawowe zawiera swoją konstrukcję', () => {
    const missing = phrases.filter((p) => !MARKERS[p.constructionId]?.test(p.en));
    expect(missing.map((p) => p.publicId)).toEqual([]);
  });

  it('konstrukcje istnieją w CONTENT_PLAN.md', () => {
    const plan = read('docs/CONTENT_PLAN.md');
    for (const phrase of phrases) {
      expect(plan).toContain(`| ${phrase.constructionId} |`);
    }
  });

  it('zachowuje proporcje kategorii i min. 25% pytań lub reakcji w każdej', () => {
    const expected = [11, 9, 9, 7, 6, 5, 4, 3, 3, 3];
    CATEGORY_IDS.forEach((category, i) => {
      const group = phrases.filter((p) => p.categoryId === category);
      const interactive = group.filter((p) => p.speechAct !== 'statement');
      expect(group.length, category).toBe(expected[i]);
      expect(interactive.length / group.length, category).toBeGreaterThanOrEqual(0.25);
    });
  });

  it('nie powtarza pytań szybkiej reakcji', () => {
    const questions = phrases.map((p) => p.quickReaction.question.toLowerCase());
    expect(new Set(questions).size).toBe(questions.length);
  });
});

describe('phraseBatchSchema', () => {
  it('odrzuca powtórzone ID i brak wymaganego pola', () => {
    const first = phrases[0];
    const base = { schemaVersion: 1, batch: 'x', status: 'review' };
    expect(phraseBatchSchema.safeParse({ ...base, phrases: [first, first] }).success).toBe(false);
    expect(
      phraseBatchSchema.safeParse({ ...base, phrases: [{ ...first, alternatives: [] }] }).success
    ).toBe(false);
  });
});
