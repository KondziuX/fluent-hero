import { describe, expect, it } from 'vitest';
import { isUserAllowed, parseAllowedUserIds } from './access';

describe('parseAllowedUserIds', () => {
  it('rozdziela po przecinku i przycina spacje', () => {
    expect(parseAllowedUserIds(' user_a , user_b,, ')).toEqual(['user_a', 'user_b']);
  });

  it('pusta wartość daje pustą listę', () => {
    expect(parseAllowedUserIds(undefined)).toEqual([]);
    expect(parseAllowedUserIds('')).toEqual([]);
  });
});

describe('isUserAllowed', () => {
  it('przepuszcza konto z listy i blokuje inne', () => {
    expect(isUserAllowed('user_a', 'user_a,user_b', false)).toBe(true);
    expect(isUserAllowed('user_c', 'user_a,user_b', false)).toBe(false);
    expect(isUserAllowed('user_c', 'user_a,user_b', true)).toBe(false);
  });

  it('bez listy: otwarte w trybie deweloperskim', () => {
    expect(isUserAllowed('user_x', undefined, false)).toBe(true);
  });

  it('bez listy: zablokowane w trybie produkcyjnym (domyślnie odmawia)', () => {
    expect(isUserAllowed('user_x', undefined, true)).toBe(false);
    expect(isUserAllowed('user_x', '  ', true)).toBe(false);
  });

  it('wymaga dokładnego dopasowania ID (nie podciągu)', () => {
    expect(isUserAllowed('user_a', 'user_ab', false)).toBe(false);
  });
});
