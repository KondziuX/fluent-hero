import type { Scenario, Turn } from './repo';

/**
 * Źródło kwestii rozmówcy. Dziś przygotowany dialog; później implementacja z AI po stronie
 * serwera (tylko za zgodą właściciela). `null` kończy rozmowę.
 */
export interface ConversationEngine {
  nextTurn(history: readonly Turn[]): Promise<Turn | null>;
}

export function scriptedEngine(scenario: Scenario): ConversationEngine {
  return { nextTurn: async (history) => scenario.turns[history.length] ?? null };
}
