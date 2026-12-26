/**
 * Port zapisu wyników. Dziś trzyma zdarzenia w pamięci przeglądarki (do odświeżenia strony).
 * W Etapie 5/7 zastąpi go implementacja wywołująca akcję serwerową i zapis w Neon —
 * interfejs fiszek się przy tym nie zmienia. `clientEventId` zapewni wtedy idempotencję.
 */
import type { Rating } from './session';

export type ReviewEvent = {
  clientEventId: string;
  phraseId: string;
  rating: Rating;
  reviewedAt: string;
};

export interface ReviewRecorder {
  record(event: ReviewEvent): Promise<void>;
}

export function createMemoryRecorder() {
  const events = new Map<string, ReviewEvent>();
  return {
    async record(event: ReviewEvent) {
      events.set(event.clientEventId, event);
    },
    list: () => [...events.values()],
  };
}

export const reviewRecorder: ReviewRecorder = createMemoryRecorder();
