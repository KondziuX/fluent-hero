/**
 * Własne frazy — czyste operacje. Fraz się nie usuwa, tylko archiwizuje; identyfikator
 * nadany przy utworzeniu nigdy się nie zmienia.
 */
import { z } from 'zod';
import { CATEGORY_IDS } from '@/lib/content-schema';

export const MAX_PHRASES = 1000;

const sentence = (label: string) =>
  z.string().trim().min(1, `${label}: pole jest wymagane`).max(300, `${label}: najwyżej 300 znaków`);

export const draftSchema = z.object({
  pl: sentence('Zdanie po polsku'),
  en: sentence('Zdanie po angielsku'),
  categoryId: z.enum(CATEGORY_IDS, 'Nieznana kategoria'),
  constructionId: z
    .string()
    .regex(/^CN-(0[1-9]|[12]\d|30)$/, 'Nieznana konstrukcja')
    .nullable(),
  situation: z.string().trim().max(500, 'Kontekst: najwyżej 500 znaków'),
});

export const ownPhraseSchema = draftSchema.extend({
  id: z.string().regex(/^MY-[A-Za-z0-9-]{8,64}$/, 'Nieprawidłowy identyfikator'),
  selected: z.boolean(),
  archivedAt: z.iso.datetime('Nieprawidłowa data archiwizacji').nullable(),
  createdAt: z.iso.datetime('Nieprawidłowa data utworzenia'),
  updatedAt: z.iso.datetime('Nieprawidłowa data zmiany'),
});

export type Draft = z.infer<typeof draftSchema>;
export type OwnPhrase = z.infer<typeof ownPhraseSchema>;
export type SentencePair = { pl: string; en: string };
export type Result = { ok: true; phrases: OwnPhrase[] } | { ok: false; error: string };

export type Context = { now: () => string; newId: () => string };
export const systemContext: Context = {
  now: () => new Date().toISOString(),
  newId: () => `MY-${crypto.randomUUID()}`,
};

/** Porównanie bez wielkości liter, interpunkcji i nadmiarowych spacji. */
export function normalize(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}'\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Duplikat = to samo zdanie po angielsku albo po polsku (jak w treści wbudowanej). */
export function findDuplicate(
  candidate: SentencePair,
  existing: readonly SentencePair[]
): SentencePair | undefined {
  const en = normalize(candidate.en);
  const pl = normalize(candidate.pl);
  return existing.find((other) => normalize(other.en) === en || normalize(other.pl) === pl);
}

function validate(
  draft: Draft,
  others: readonly OwnPhrase[],
  builtIn: readonly SentencePair[]
): { ok: true; draft: Draft } | { ok: false; error: string } {
  const parsed = draftSchema.safeParse(draft);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  if (findDuplicate(parsed.data, others)) {
    return { ok: false, error: 'Masz już taką frazę (sprawdź też zarchiwizowane).' };
  }
  if (findDuplicate(parsed.data, builtIn)) {
    return { ok: false, error: 'Taka fraza jest już wśród wbudowanych.' };
  }
  return { ok: true, draft: parsed.data };
}

export function addPhrase(
  phrases: readonly OwnPhrase[],
  draft: Draft,
  builtIn: readonly SentencePair[],
  context: Context = systemContext
): Result {
  if (phrases.length >= MAX_PHRASES) return { ok: false, error: `Limit to ${MAX_PHRASES} fraz.` };
  const checked = validate(draft, phrases, builtIn);
  if (!checked.ok) return checked;
  const now = context.now();
  const phrase: OwnPhrase = {
    ...checked.draft,
    id: context.newId(),
    selected: true,
    archivedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  return { ok: true, phrases: [...phrases, phrase] };
}

function change(
  phrases: readonly OwnPhrase[],
  id: string,
  update: (phrase: OwnPhrase) => OwnPhrase
): Result {
  if (!phrases.some((p) => p.id === id)) return { ok: false, error: 'Nie ma takiej frazy.' };
  return { ok: true, phrases: phrases.map((p) => (p.id === id ? update(p) : p)) };
}

export function editPhrase(
  phrases: readonly OwnPhrase[],
  id: string,
  draft: Draft,
  builtIn: readonly SentencePair[],
  context: Context = systemContext
): Result {
  const checked = validate(draft, phrases.filter((p) => p.id !== id), builtIn);
  if (!checked.ok) return checked;
  return change(phrases, id, (p) => ({ ...p, ...checked.draft, updatedAt: context.now() }));
}

export function setArchived(
  phrases: readonly OwnPhrase[],
  id: string,
  archived: boolean,
  context: Context = systemContext
): Result {
  const now = context.now();
  return change(phrases, id, (p) => ({
    ...p,
    archivedAt: archived ? now : null,
    selected: archived ? false : p.selected,
    updatedAt: now,
  }));
}

export function setSelected(phrases: readonly OwnPhrase[], id: string, selected: boolean): Result {
  return change(phrases, id, (p) => ({ ...p, selected: selected && !p.archivedAt }));
}

export type Filter = {
  query: string;
  categoryId: string;
  constructionId: string;
  status: 'active' | 'selected' | 'archived';
};

export const NO_FILTER: Filter = { query: '', categoryId: '', constructionId: '', status: 'active' };

export function filterPhrases(phrases: readonly OwnPhrase[], filter: Filter): OwnPhrase[] {
  const query = normalize(filter.query);
  return phrases.filter((p) => {
    if (filter.status === 'archived' ? !p.archivedAt : p.archivedAt) return false;
    if (filter.status === 'selected' && !p.selected) return false;
    if (filter.categoryId && p.categoryId !== filter.categoryId) return false;
    if (filter.constructionId && p.constructionId !== filter.constructionId) return false;
    return !query || [p.pl, p.en, p.situation].some((text) => normalize(text).includes(query));
  });
}

export const trainingPhrases = (phrases: readonly OwnPhrase[]) =>
  phrases.filter((p) => p.selected && !p.archivedAt);
