import { describe, expect, it } from 'vitest';
import {
  NO_FILTER,
  addPhrase,
  editPhrase,
  filterPhrases,
  setArchived,
  setSelected,
  trainingPhrases,
  type Context,
  type Draft,
  type OwnPhrase,
  type Result,
} from './model';
import { loadPhrases, savePhrases, storageKey, type Store } from './storage';
import { planImport, readRows, toCsv, toJson } from './transfer';

let counter = 0;
const context: Context = {
  now: () => '2026-12-31T10:00:00.000Z',
  newId: () => `MY-test-${String(++counter).padStart(6, '0')}`,
};

const draft: Draft = {
  pl: 'Muszę to przemyśleć.',
  en: 'I need to think it over.',
  categoryId: 'PRA',
  constructionId: null,
  situation: '',
};
const builtIn = [{ pl: 'Wbudowana.', en: 'Built in.' }];

function unwrap(result: Result): OwnPhrase[] {
  if (!result.ok) throw new Error(result.error);
  return result.phrases;
}

const one = () => unwrap(addPhrase([], draft, builtIn, context));

function memoryStore(): Store {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe('operacje', () => {
  it('edycja i archiwizacja zachowują identyfikator, a fraza nie znika', () => {
    const list = one();
    const { id } = list[0];
    const edited = unwrap(editPhrase(list, id, { ...draft, en: 'Let me think it over.' }, builtIn, context));
    expect(edited[0]).toMatchObject({ id, en: 'Let me think it over.' });
    const archived = unwrap(setArchived(edited, id, true, context));
    expect(archived).toHaveLength(1);
    expect(archived[0]).toMatchObject({ id, selected: false });
    expect(trainingPhrases(archived)).toEqual([]);
    expect(unwrap(setSelected(archived, id, true))[0].selected).toBe(false);
    expect(unwrap(setArchived(archived, id, false, context))[0].archivedAt).toBeNull();
  });

  it('waliduje pola i chroni przed duplikatami, także wbudowanymi', () => {
    const list = one();
    for (const bad of [
      { ...draft, pl: '  ' },
      { ...draft, en: 'x'.repeat(301) },
      { ...draft, constructionId: 'CN-99' },
      { ...draft, pl: 'Inne.', en: ' i need to THINK it over!! ' },
      { ...draft, pl: 'Inne.', en: 'built in' },
    ]) {
      expect(addPhrase(list, bad, builtIn, context).ok).toBe(false);
    }
  });

  it('filtruje po tekście, kategorii, konstrukcji i stanie', () => {
    let list = one();
    list = unwrap(
      addPhrase(list, { ...draft, pl: 'Gdzie dworzec?', en: 'Where is the station?', categoryId: 'POD', constructionId: 'CN-13' }, builtIn, context)
    );
    expect(filterPhrases(list, { ...NO_FILTER, query: 'DWORZEC' })).toHaveLength(1);
    expect(filterPhrases(list, { ...NO_FILTER, categoryId: 'PRA' })).toHaveLength(1);
    expect(filterPhrases(list, { ...NO_FILTER, constructionId: 'CN-13' })).toHaveLength(1);
    expect(filterPhrases(list, { ...NO_FILTER, status: 'archived' })).toHaveLength(0);
  });
});

describe('zapis lokalny', () => {
  it('rozdziela konta', () => {
    const store = memoryStore();
    expect(savePhrases(store, 'konto-a', one())).toBe(true);
    expect(loadPhrases(store, 'konto-b')).toEqual({ ok: true, phrases: [] });
    expect(savePhrases(store, 'konto-b', [])).toBe(true);
    const a = loadPhrases(store, 'konto-a');
    expect(a.ok && a.phrases).toHaveLength(1);
  });

  it('nie nadpisuje uszkodzonych danych', () => {
    const store = memoryStore();
    store.setItem(storageKey('a'), '{uszkodzone');
    expect(loadPhrases(store, 'a').ok).toBe(false);
    expect(savePhrases(store, 'a', [])).toBe(false);
    expect(store.getItem(storageKey('a'))).toBe('{uszkodzone');
  });
});

describe('import i eksport', () => {
  const tricky = () =>
    unwrap(
      addPhrase(
        [],
        { ...draft, pl: '=SUMA(1); "cytat", a potem\nnowa linia', situation: '- myślnik' },
        builtIn,
        context
      )
    );

  it.each([
    ['json', toJson],
    ['csv', toCsv],
  ])('%s wraca bez strat i z tym samym identyfikatorem', (extension, serialize) => {
    const list = tricky();
    const plan = planImport(readRows(serialize(list), `x.${extension}`), [], builtIn, context);
    expect(plan.errors).toEqual([]);
    expect(plan.toAdd).toEqual(list);
  });

  it('CSV zabezpiecza komórki przed formułami', () => {
    expect(toCsv(tricky())).toContain(`"'=SUMA(1)`);
  });

  it('ponowny import niczego nie dubluje ani nie nadpisuje', () => {
    const list = one();
    const again = planImport(readRows(toJson(list), 'x.json'), list, builtIn, context);
    expect(again).toEqual({ toAdd: [], duplicates: 1, errors: [] });
    const changed = [{ ...list[0], pl: 'Zmienione.', en: 'Changed.' }];
    const conflict = planImport(changed, list, builtIn, context);
    expect(conflict.toAdd).toEqual([]);
    expect(conflict.errors).toHaveLength(1);
  });

  it('przyjmuje prosty CSV z przecinkami i zgłasza błędne wiersze', () => {
    const csv = 'pl,en,categoryId\nRaz.,One.,ST\nDwa.,Two.,XXX\nRaz.,One.,ST\n,Three.,ST\n';
    const plan = planImport(readRows(csv, 'a.CSV'), [], builtIn, context);
    expect(plan.toAdd).toHaveLength(1);
    expect(plan.toAdd[0].id).toMatch(/^MY-/);
    expect(plan.duplicates).toBe(1);
    expect(plan.errors.map((e) => e.row)).toEqual([2, 4]);
  });

  it('odrzuca nieczytelny plik', () => {
    expect(() => readRows('{', 'a.json')).toThrow();
    expect(() => readRows('{"a":1}', 'a.json')).toThrow();
    expect(() => readRows('a;b\n1;2', 'a.csv')).toThrow(/pl/);
    expect(() => readRows('pl;en;categoryId\n"x;y;ST', 'a.csv')).toThrow();
    expect(() => readRows('pl;en;categoryId\nza\uFFFD;a;ST', 'a.csv')).toThrow(/UTF-8/);
  });
});
