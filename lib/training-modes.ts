/** Tryby treningu. Niegotowe (`available: false`) interfejs musi oznaczać wprost. */

export const TRAINING_MODES = [
  {
    slug: 'fiszki-glosowe',
    title: 'Fiszki głosowe',
    description: 'Widzisz sytuację po polsku, mówisz po angielsku, odsłuchujesz wzór.',
    stage: 7,
    available: true,
  },
  {
    slug: 'szybka-reakcja',
    title: 'Szybka reakcja',
    description: 'Nowa sytuacja i kilka sekund na zbudowanie własnego zdania.',
    stage: 8,
    available: false,
  },
  {
    slug: 'symulacja-rozmowy',
    title: 'Symulacja rozmowy',
    description: 'Rozmówca zadaje pytania, a ty odpowiadasz własnymi słowami.',
    stage: 9,
    available: false,
  },
  {
    slug: 'wyrazanie-opinii',
    title: 'Wyrażanie opinii',
    description: 'Mówisz 30–120 sekund na temat, uzasadniasz i odpowiadasz na kontrargumenty.',
    stage: 9,
    available: false,
  },
  {
    slug: 'tryb-audio',
    title: 'Tryb audio',
    description: 'Sesja 2–5 minut bez patrzenia na ekran: słuchasz, mówisz, powtarzasz.',
    stage: 11,
    available: false,
  },
] as const;

export type TrainingMode = (typeof TRAINING_MODES)[number];
export type TrainingModeSlug = TrainingMode['slug'];

export function findTrainingMode(slug: string): TrainingMode | undefined {
  return TRAINING_MODES.find((mode) => mode.slug === slug);
}

/** Domyślny dzienny cel z dokumentacji (PRODUCT_SPEC): 10–15 minut. */
export const DAILY_GOAL_MINUTES = { min: 10, max: 15 } as const;
