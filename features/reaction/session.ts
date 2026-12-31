/** Przebieg sesji i licznik — czyste funkcje. Licznik niczego nie przerywa ani nie ocenia. */
import type { Rating } from '@/features/training/session';

/** `listening` = lektor czyta pytanie; `answering` = próba użytkownika; `review` = przykład. */
export type Phase = 'listening' | 'answering' | 'review';

export type ReactionState = { index: number; phase: Phase; ratings: Rating[] };

export type Action =
  | { type: 'question-ready' }
  | { type: 'show-example' }
  | { type: 'rate'; rating: Rating; nextPhase: Phase };

export const startState = (phase: Phase): ReactionState => ({ index: 0, phase, ratings: [] });

export function reduce(state: ReactionState, action: Action): ReactionState {
  switch (action.type) {
    case 'question-ready':
      return state.phase === 'listening' ? { ...state, phase: 'answering' } : state;
    case 'show-example':
      return state.phase === 'review' ? state : { ...state, phase: 'review' };
    case 'rate':
      if (state.phase !== 'review') return state;
      return {
        index: state.index + 1,
        phase: action.nextPhase,
        ratings: [...state.ratings, action.rating],
      };
  }
}

/** 0 oznacza licznik wyłączony. */
export const TIMER_OPTIONS = [0, 3, 5, 8, 10] as const;
export const DEFAULT_TIMER = 5;

export function remainingSeconds(startedAt: number, now: number, total: number): number {
  return Math.max(0, Math.ceil(total - (now - startedAt) / 1000));
}

/** Zabezpieczenie, gdy przeglądarka nie zgłosi końca odsłuchu. */
export function speechTimeoutMs(text: string, rate: number): number {
  return Math.round((4000 + text.length * 90) / rate);
}
