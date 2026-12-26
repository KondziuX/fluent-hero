import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THEME_ACCENT, THEME_BACKGROUND, THEME_CARD } from './theme';

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8');
const token = (name: string) => css.match(new RegExp(`--${name}: (#[0-9A-Fa-f]{6});`))?.[1];

describe('motyw', () => {
  it('tokeny CSS zgadzają się z kolorami używanymi w kodzie', () => {
    expect(token('background')).toBe(THEME_BACKGROUND);
    expect(token('card')).toBe(THEME_CARD);
    expect(token('primary')).toBe(THEME_ACCENT);
  });
});
