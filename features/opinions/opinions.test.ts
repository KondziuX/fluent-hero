import { describe, expect, it } from 'vitest';
import { hasConstruction } from '@/features/speaking/constructions';
import { listTopics } from './repo';
import { DEFAULT_TALK_TIME, STEPS, TALK_TIMES, sampleLines } from './steps';

const topics = await listTopics();

describe('tematy', () => {
  it('to sześć OP-01–OP-06 z istniejącymi konstrukcjami', () => {
    expect(topics.map((t) => t.id)).toEqual(['OP-01', 'OP-02', 'OP-03', 'OP-04', 'OP-05', 'OP-06']);
    expect(topics.flatMap((t) => t.constructionIds).every(hasConstruction)).toBe(true);
  });
});

describe('pętla wypowiedzi', () => {
  it('ma sześć kroków w ustalonej kolejności', () => {
    expect(STEPS.map((s) => s.id)).toEqual([
      'opinion', 'reason', 'example', 'counterargument', 'reply', 'summary',
    ]);
  });

  it('przykład wstawia kontrargument tematu w czwartym kroku', () => {
    for (const topic of topics) {
      const lines = sampleLines(topic);
      expect(lines).toHaveLength(6);
      expect(lines[3].en).toBe(topic.counterargument);
      expect(lines.every((line) => line.en.length > 0)).toBe(true);
    }
  });

  it('czas mieści się w 30–120 sekundach', () => {
    expect(Math.min(...TALK_TIMES)).toBe(30);
    expect(Math.max(...TALK_TIMES)).toBe(120);
    expect(TALK_TIMES).toContain(DEFAULT_TALK_TIME);
  });
});
