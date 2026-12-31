import { describe, expect, it } from 'vitest';
import { listTrainingPhrases } from '@/features/phrases/repo';
import { reduce, remainingSeconds, speechTimeoutMs, startState } from './session';
import { MIXED, buildTasks, tasksFor } from './tasks';

const phrases = await listTrainingPhrases();
const constructionIds = [...new Set(phrases.map((p) => p.constructionId))];

describe('zadania', () => {
  it('zestaw mieszany to 10 zadań o różnych konstrukcjach', () => {
    for (const exercise of ['transfer', 'reaction'] as const) {
      const tasks = buildTasks(phrases, exercise, MIXED);
      expect(tasks).toHaveLength(10);
      expect(new Set(tasks.map((t) => t.constructionId)).size).toBe(10);
    }
  });

  it('reakcja pyta po angielsku pytaniami z partii, transfer używa poleceń', () => {
    const questions = new Set(phrases.map((p) => p.quickReaction.question));
    expect(buildTasks(phrases, 'reaction', MIXED).every((t) => questions.has(t.prompt))).toBe(true);
    const commands = new Set(phrases.map((p) => p.transferExercise.task));
    expect(buildTasks(phrases, 'transfer', MIXED).every((t) => commands.has(t.prompt))).toBe(true);
  });

  it('jedna konstrukcja daje tylko różne zadania tej konstrukcji', () => {
    for (const id of constructionIds) {
      expect(buildTasks(phrases, 'reaction', id), id).toHaveLength(2);
      const transfer = tasksFor(phrases, 'transfer', id);
      expect(transfer.length, id).toBeGreaterThanOrEqual(2);
      expect(transfer.every((t) => t.constructionId === id)).toBe(true);
      expect(new Set(transfer.map((t) => t.id)).size).toBe(transfer.length);
      expect(buildTasks(phrases, 'transfer', id).length).toBeLessThanOrEqual(10);
    }
  });
});

describe('przebieg', () => {
  it('przechodzi od odsłuchu przez próbę i przykład do następnego zadania', () => {
    let state = startState('listening');
    state = reduce(state, { type: 'question-ready' });
    expect(state.phase).toBe('answering');
    state = reduce(state, { type: 'show-example' });
    state = reduce(state, { type: 'rate', rating: 'known', nextPhase: 'listening' });
    expect(state).toEqual({ index: 1, phase: 'listening', ratings: ['known'] });
  });

  it('nie pozwala ocenić przed przykładem i ignoruje spóźniony koniec odsłuchu', () => {
    const answering = startState('answering');
    expect(reduce(answering, { type: 'rate', rating: 'known', nextPhase: 'answering' })).toBe(answering);
    const review = reduce(answering, { type: 'show-example' });
    expect(reduce(review, { type: 'question-ready' })).toBe(review);
  });
});

describe('czas', () => {
  it('odlicza do zera i nie schodzi poniżej', () => {
    expect(remainingSeconds(0, 0, 5)).toBe(5);
    expect(remainingSeconds(0, 4100, 5)).toBe(1);
    expect(remainingSeconds(0, 9000, 5)).toBe(0);
  });

  it('daje wolniejszemu odsłuchowi więcej czasu', () => {
    expect(speechTimeoutMs('How are you?', 0.75)).toBeGreaterThan(speechTimeoutMs('How are you?', 1));
  });
});
