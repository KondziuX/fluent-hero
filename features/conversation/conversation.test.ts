import { describe, expect, it } from 'vitest';
import { hasConstruction, patternsFor } from '@/features/speaking/constructions';
import { scriptedEngine } from './engine';
import { listScenarios, type Turn } from './repo';

const scenarios = await listScenarios();

describe('scenariusze', () => {
  it('to pięć zaplanowanych SC-01–SC-05', () => {
    expect(scenarios.map((s) => s.id)).toEqual(['SC-01', 'SC-02', 'SC-03', 'SC-04', 'SC-05']);
  });

  it('używają istniejących konstrukcji zgodnych z planem treści', () => {
    const used = (index: number) =>
      [...new Set(scenarios[index].turns.flatMap((t) => t.constructionIds))].sort();
    expect(used(0)).toEqual(['CN-17', 'CN-22', 'CN-23', 'CN-26']);
    expect(used(1)).toEqual(['CN-05', 'CN-07', 'CN-15', 'CN-27']);
    expect(used(2)).toEqual(['CN-03', 'CN-08', 'CN-27', 'CN-28']);
    expect(used(3)).toEqual(['CN-13', 'CN-24', 'CN-28']);
    expect(used(4)).toEqual(['CN-04', 'CN-15', 'CN-27']);
    expect(scenarios.flatMap((s) => s.turns.flatMap((t) => t.constructionIds)).every(hasConstruction)).toBe(true);
    expect(patternsFor(['CN-01', 'CN-99'])).toEqual(['I think … because …']);
  });
});

describe('przygotowany silnik rozmowy', () => {
  it('podaje kwestie po kolei i kończy rozmowę', async () => {
    for (const scenario of scenarios) {
      const engine = scriptedEngine(scenario);
      const history: Turn[] = [];
      for (let turn = await engine.nextTurn(history); turn; turn = await engine.nextTurn(history)) {
        history.push(turn);
      }
      expect(history).toEqual(scenario.turns);
    }
  });
});
