/** Import i eksport JSON/CSV. Import tylko dodaje — nigdy nie nadpisuje istniejących fraz. */
import {
  MAX_PHRASES,
  findDuplicate,
  normalize,
  ownPhraseSchema,
  systemContext,
  type Context,
  type OwnPhrase,
  type SentencePair,
} from './model';

export const MAX_FILE_BYTES = 1_000_000;
const COLUMNS = [
  'id',
  'pl',
  'en',
  'categoryId',
  'constructionId',
  'situation',
  'selected',
  'archivedAt',
  'createdAt',
  'updatedAt',
] as const;

/** Średnik, bo tak otwiera CSV polski Excel. */
const DELIMITER = ';';
/** Arkusz mógłby potraktować taką komórkę jak formułę. */
const FORMULA = /^[=+\-@\t\r]/;

export function toJson(phrases: readonly OwnPhrase[]): string {
  return JSON.stringify({ format: 'fluent-hero-phrases', version: 1, phrases }, null, 2);
}

function toCell(value: unknown): string {
  let text = value === null ? '' : String(value);
  if (FORMULA.test(text)) text = `'${text}`;
  return /["\n\r;,]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** Znacznik BOM pozwala Excelowi rozpoznać UTF-8. */
export function toCsv(phrases: readonly OwnPhrase[]): string {
  const rows = phrases.map((p) => COLUMNS.map((column) => toCell(p[column])).join(DELIMITER));
  return `\uFEFF${[COLUMNS.join(DELIMITER), ...rows].join('\r\n')}\r\n`;
}

function splitCsv(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') cell += text[++i];
      else quoted = false;
    } else if (char === '"' && cell === '') quoted = true;
    else if (char === delimiter) {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      rows.push([...row, cell]);
      row = [];
      cell = '';
    } else cell += char;
  }
  if (quoted) throw new Error('Niezamknięty cudzysłów w pliku CSV.');
  if (cell !== '' || row.length) rows.push([...row, cell]);
  return rows.filter((cells) => cells.some((value) => value.trim() !== ''));
}

function csvRows(text: string): unknown[] {
  const header = text.split(/\r?\n/, 1)[0];
  const delimiter = header.split(';').length >= header.split(',').length ? ';' : ',';
  const [columns, ...rows] = splitCsv(text, delimiter);
  const names = (columns ?? []).map((name) => name.trim());
  for (const required of ['pl', 'en', 'categoryId']) {
    if (!names.includes(required)) throw new Error(`W nagłówku CSV brakuje kolumny „${required}”.`);
  }
  return rows.map((cells) => {
    const record: Record<string, unknown> = {};
    names.forEach((name, index) => {
      let value = cells[index] ?? '';
      if (value.startsWith("'") && FORMULA.test(value.slice(1))) value = value.slice(1);
      if (value === '') return;
      record[name] = name === 'selected' ? { true: true, false: false }[value.toLowerCase()] ?? value : value;
    });
    return record;
  });
}

/** Zwraca surowe wiersze; rzuca błąd, gdy cały plik jest nie do odczytania. */
export function readRows(text: string, fileName: string): unknown[] {
  const clean = text.replace(/^\uFEFF/, '');
  if (clean.includes('\uFFFD')) throw new Error('Plik nie jest w UTF-8. Zapisz go jako „CSV UTF-8”.');
  if (/\.csv$/i.test(fileName)) return csvRows(clean);

  let data: unknown;
  try {
    data = JSON.parse(clean);
  } catch {
    throw new Error('To nie jest poprawny plik JSON.');
  }
  const rows = Array.isArray(data) ? data : (data as { phrases?: unknown } | null)?.phrases;
  if (!Array.isArray(rows)) throw new Error('W pliku JSON nie ma listy fraz.');
  return rows;
}

export type ImportPlan = {
  toAdd: OwnPhrase[];
  duplicates: number;
  errors: { row: number; message: string }[];
};

/** Sprawdza wiersze i niczego nie zapisuje — zapis następuje po potwierdzeniu. */
export function planImport(
  rows: readonly unknown[],
  existing: readonly OwnPhrase[],
  builtIn: readonly SentencePair[],
  context: Context = systemContext
): ImportPlan {
  const plan: ImportPlan = { toAdd: [], duplicates: 0, errors: [] };
  const known: OwnPhrase[] = [...existing];

  rows.forEach((raw, index) => {
    const row = index + 1;
    const fail = (message: string) => plan.errors.push({ row, message });
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return fail('To nie jest fraza.');

    const now = context.now();
    const parsed = ownPhraseSchema.safeParse({
      id: context.newId(),
      constructionId: null,
      situation: '',
      selected: false,
      archivedAt: null,
      createdAt: now,
      updatedAt: now,
      ...raw,
    });
    if (!parsed.success) return fail(parsed.error.issues[0].message);

    const phrase = { ...parsed.data, selected: parsed.data.selected && !parsed.data.archivedAt };
    const sameId = known.find((p) => p.id === phrase.id);
    if (sameId) {
      const identical =
        normalize(sameId.en) === normalize(phrase.en) && normalize(sameId.pl) === normalize(phrase.pl);
      if (identical) plan.duplicates += 1;
      else fail('Ten identyfikator ma już inna fraza — nie nadpisuję.');
      return;
    }
    if (findDuplicate(phrase, known) || findDuplicate(phrase, builtIn)) {
      plan.duplicates += 1;
      return;
    }
    if (known.length >= MAX_PHRASES) return fail(`Przekroczony limit ${MAX_PHRASES} fraz.`);
    known.push(phrase);
    plan.toAdd.push(phrase);
  });

  return plan;
}
