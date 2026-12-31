/** Preferencje nauki — czysta logika. Zapis lokalny, osobno dla każdego konta. */
import { z } from 'zod';
import { CATEGORY_IDS } from '@/lib/content-schema';

export type CategoryId = (typeof CATEGORY_IDS)[number];

export const CATEGORY_NAMES: Record<CategoryId, string> = {
  OPI: 'Opinie i argumentowanie',
  ST: 'Small talk i codzienne rozmowy',
  PRA: 'Praca, biznes i e-commerce',
  HIS: 'Historie i doświadczenia',
  PRO: 'Rozwiązywanie problemów',
  REL: 'Relacje i emocje',
  TEC: 'Technologia i zainteresowania',
  POD: 'Podróże i wakacje',
  RES: 'Restauracje i zakupy',
  TEL: 'Rozmowy telefoniczne',
};

export const PRIORITY_COUNT = 3;
export const SHARE_OPTIONS = [50, 60, 70, 80, 90, 100] as const;
export const DEFAULT_SHARE = 70;

const preferencesSchema = z.object({
  priorities: z
    .array(z.enum(CATEGORY_IDS))
    .max(PRIORITY_COUNT)
    .refine((list) => new Set(list).size === list.length),
  share: z.literal([...SHARE_OPTIONS]),
});

export type Preferences = z.infer<typeof preferencesSchema>;

export const DEFAULT_PREFERENCES: Preferences = { priorities: [], share: DEFAULT_SHARE };

export function parsePreferences(raw: string | null): Preferences {
  if (!raw) return DEFAULT_PREFERENCES;
  try {
    const result = preferencesSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export const storageKey = (userId: string) => `fluent-hero:preferences:${userId}`;

/** Dodaje albo usuwa kategorię; czwartej nie przyjmuje. */
export function togglePriority(preferences: Preferences, id: CategoryId): Preferences {
  const { priorities } = preferences;
  if (priorities.includes(id)) {
    return { ...preferences, priorities: priorities.filter((other) => other !== id) };
  }
  if (priorities.length >= PRIORITY_COUNT) return preferences;
  return { ...preferences, priorities: [...priorities, id] };
}

/** Priorytety działają dopiero, gdy wybrane są wszystkie trzy. */
export const isActive = (preferences: Preferences) =>
  preferences.priorities.length === PRIORITY_COUNT;
