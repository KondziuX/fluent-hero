import { describe, expect, it } from 'vitest';
import { listTrainingPhrases } from '@/features/phrases/repo';
import { CATEGORY_IDS } from '@/lib/content-schema';
import {
  CATEGORY_NAMES,
  DEFAULT_PREFERENCES,
  SHARE_OPTIONS,
  parsePreferences,
  storageKey,
  togglePriority,
  type CategoryId,
  type Preferences,
} from './preferences';
import { priorityQuota, selectForSession } from './selection';

const phrases = await listTrainingPhrases();

function seeded(seed: number) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

const prefs = (priorities: CategoryId[], share: Preferences['share'] = 70): Preferences => ({
  priorities,
  share,
});

const fromPriorities = (picked: typeof phrases, ids: readonly string[]) =>
  picked.filter((p) => ids.includes(p.categoryId)).length;

describe('preferencje', () => {
  it('10 kategorii i domyślnie 70/30', () => {
    expect(Object.keys(CATEGORY_NAMES)).toHaveLength(10);
    expect(Object.keys(CATEGORY_NAMES).sort()).toEqual([...CATEGORY_IDS].sort());
    expect(DEFAULT_PREFERENCES).toEqual({ priorities: [], share: 70 });
  });

  it('przyjmuje najwyżej trzy kategorie i pozwala odznaczyć', () => {
    let value = DEFAULT_PREFERENCES;
    for (const id of ['OPI', 'ST', 'PRA', 'HIS'] as const) value = togglePriority(value, id);
    expect(value.priorities).toEqual(['OPI', 'ST', 'PRA']);
    expect(togglePriority(value, 'ST').priorities).toEqual(['OPI', 'PRA']);
  });

  it('odrzuca uszkodzony zapis', () => {
    for (const raw of [null, '{', '{"priorities":["X"],"share":70}', '{"priorities":["ST","ST"],"share":70}', '{"priorities":[],"share":15}']) {
      expect(parsePreferences(raw)).toEqual(DEFAULT_PREFERENCES);
    }
    const saved = prefs(['OPI', 'ST', 'PRA'], 80);
    expect(parsePreferences(JSON.stringify(saved))).toEqual(saved);
  });

  it('klucz zapisu jest osobny dla każdego konta', () => {
    expect(storageKey('a')).not.toBe(storageKey('b'));
  });
});

describe('losowanie kart', () => {
  it('trzyma proporcję dla każdej opcji, gdy fraz wystarcza', () => {
    const ids: CategoryId[] = ['OPI', 'PRA', 'ST'];
    for (const share of SHARE_OPTIONS) {
      for (let seed = 1; seed <= 20; seed++) {
        const picked = selectForSession(phrases, prefs(ids, share), 10, seeded(seed));
        expect(picked).toHaveLength(10);
        expect(new Set(picked).size).toBe(10);
        expect(fromPriorities(picked, ids)).toBe(priorityQuota(share));
      }
    }
  });

  it('uzupełnia sesję, gdy w wybranych kategoriach brakuje fraz', () => {
    const ids: CategoryId[] = ['POD', 'RES', 'TEL'];
    const picked = selectForSession(phrases, prefs(ids, 100), 10, seeded(3));
    expect(picked).toHaveLength(10);
    expect(fromPriorities(picked, ids)).toBe(phrases.filter((p) => ids.includes(p.categoryId)).length);
  });

  it('uzupełnia z priorytetów, gdy brakuje pozostałych, i nie przekracza puli', () => {
    const small = phrases.filter((p) => ['OPI', 'PRA', 'ST'].includes(p.categoryId)).slice(0, 8);
    const picked = selectForSession(small, prefs(['OPI', 'PRA', 'ST']), 10, seeded(5));
    expect(picked).toHaveLength(8);
    expect(new Set(picked).size).toBe(8);
  });

  it('bez trzech priorytetów losuje jak dotąd', () => {
    const picked = selectForSession(phrases, prefs(['OPI']), 10, seeded(7));
    expect(picked).toHaveLength(10);
    expect(new Set(picked.map((p) => p.constructionId)).size).toBe(10);
  });
});
