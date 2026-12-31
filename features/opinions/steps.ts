/** Pętla wypowiedzi: stałe kroki i czas. Czas jest celem, nie pomiarem — niczego nie kończy. */
import type { Topic } from './repo';

export type StepId = 'opinion' | 'reason' | 'example' | 'counterargument' | 'reply' | 'summary';

export const STEPS: { id: StepId; title: string; task: string; starter?: string }[] = [
  { id: 'opinion', title: 'Opinia', task: 'Powiedz, co o tym myślisz.', starter: 'I think …' },
  { id: 'reason', title: 'Uzasadnienie', task: 'Powiedz dlaczego.', starter: 'The main reason is that …' },
  { id: 'example', title: 'Przykład', task: 'Podaj przykład z życia.', starter: 'Take … for example.' },
  { id: 'counterargument', title: 'Kontrargument', task: 'Posłuchaj drugiej strony.' },
  { id: 'reply', title: 'Odpowiedź', task: 'Odpowiedz na kontrargument.', starter: 'That’s a good point, but …' },
  { id: 'summary', title: 'Podsumowanie', task: 'Zbierz swoje zdanie w jednym–dwóch zdaniach.', starter: 'So all in all, …' },
];

export const TALK_TIMES = [30, 60, 90, 120] as const;
export const DEFAULT_TALK_TIME = 60;

/** Przykładowa wypowiedź w kolejności pętli, z kontrargumentem rozmówcy. */
export function sampleLines(topic: Topic): { step: StepId; title: string; en: string }[] {
  return STEPS.map(({ id, title }) => ({
    step: id,
    title,
    en: id === 'counterargument' ? topic.counterargument : topic.sample[id],
  }));
}
