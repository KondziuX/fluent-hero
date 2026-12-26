import { describe, expect, it } from 'vitest';
import { createMemoryRecorder } from './recorder';
import { createSession, rate, selectPhrases, type SessionState } from './session';

const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
const low = () => 0;
const high = () => 0.999;

describe('sesja fiszek', () => {
  it('trudna fraza wraca po 3 do 5 kartach', () => {
    expect(rate(createSession(ids), 'not-yet', low).queue.indexOf('a')).toBe(3);
    expect(rate(createSession(ids), 'not-yet', high).queue.indexOf('a')).toBe(5);
  });

  it('wraca najwyżej dwa razy, a sesja zawsze się kończy', () => {
    let state: SessionState = createSession(ids);
    while (state.queue.length > 0) state = rate(state, 'not-yet', low);
    expect(state.shown).toBe(ids.length * 3);
    expect(state.difficult).toHaveLength(ids.length);
  });

  it('znana fraza nie wraca', () => {
    const state = rate(createSession(ids), 'known');
    expect(state.queue).not.toContain('a');
    expect(state.known).toEqual(['a']);
  });

  it('przy krótkiej kolejce trudna fraza idzie na koniec', () => {
    expect(rate(createSession(['a', 'b']), 'not-yet', high).queue).toEqual(['b', 'a']);
  });
});

describe('wybór fraz', () => {
  const phrases = Array.from({ length: 60 }, (_, i) => ({
    publicId: `p${i}`,
    constructionId: `c${i % 30}`,
  }));

  it('daje 10 różnych fraz o różnych konstrukcjach', () => {
    const picked = selectPhrases(phrases);
    expect(new Set(picked.map((p) => p.publicId)).size).toBe(10);
    expect(new Set(picked.map((p) => p.constructionId)).size).toBe(10);
  });
});

describe('zapis w pamięci', () => {
  it('to samo zdarzenie wysłane dwa razy liczy się raz', async () => {
    const recorder = createMemoryRecorder();
    const event = { clientEventId: '1', phraseId: 'a', rating: 'known' as const, reviewedAt: 'x' };
    await recorder.record(event);
    await recorder.record(event);
    expect(recorder.list()).toHaveLength(1);
  });
});
