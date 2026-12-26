/** Czysta logika lektora: dobór głosów i ustawienia. Bez dostępu do przeglądarki. */
import { z } from 'zod';

export const ACCENTS = ['en-US', 'en-GB'] as const;
export const RATES = [1, 0.75] as const;
export const SLOW_RATE = 0.75;

export type Accent = (typeof ACCENTS)[number];
export type SpeechLang = Accent | 'pl-PL';

export const voiceSettingsSchema = z.object({
  accent: z.enum(ACCENTS).catch('en-US'),
  rate: z.union([z.literal(1), z.literal(0.75)]).catch(1),
  /** voiceURI wybranego głosu dla języka; brak = wybór automatyczny. */
  voices: z.record(z.string(), z.string()).catch({}),
});

export type VoiceSettings = z.infer<typeof voiceSettingsSchema>;

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = { accent: 'en-US', rate: 1, voices: {} };

export function parseVoiceSettings(stored: string | null): VoiceSettings {
  if (!stored) return DEFAULT_VOICE_SETTINGS;
  try {
    const result = voiceSettingsSchema.safeParse(JSON.parse(stored));
    return result.success ? result.data : DEFAULT_VOICE_SETTINGS;
  } catch {
    return DEFAULT_VOICE_SETTINGS;
  }
}

export type VoiceInfo = { voiceURI: string; lang: string; default?: boolean };

/** Android podaje czasem „en_US” zamiast „en-US”. */
const normalize = (lang: string) => lang.replace('_', '-').toLowerCase();

export function voicesFor<T extends VoiceInfo>(voices: readonly T[], lang: SpeechLang): T[] {
  return voices.filter((voice) => normalize(voice.lang) === lang.toLowerCase());
}

/** Wybrany głos, a gdy go nie ma — domyślny albo pierwszy dla tego języka. */
export function pickVoice<T extends VoiceInfo>(
  voices: readonly T[],
  lang: SpeechLang,
  preferredURI?: string
): T | undefined {
  const matching = voicesFor(voices, lang);
  return (
    matching.find((voice) => voice.voiceURI === preferredURI) ??
    matching.find((voice) => voice.default) ??
    matching[0]
  );
}
