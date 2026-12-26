import { describe, expect, it } from 'vitest';
import { NAV_ITEMS, isNavActive } from './navigation';
import { TRAINING_MODES, findTrainingMode } from './training-modes';

describe('dolna nawigacja', () => {
  it('ma cztery zakładki w ustalonej kolejności', () => {
    expect(NAV_ITEMS.map((item) => item.label)).toEqual([
      'Start',
      'Moje frazy',
      'Postępy',
      'Ustawienia',
    ]);
  });

  it('zaznacza Start na ekranach treningu i starych lekcji', () => {
    expect(isNavActive('/learn', '/learn')).toBe(true);
    expect(isNavActive('/trening/tryb-audio', '/learn')).toBe(true);
    expect(isNavActive('/lekcje', '/learn')).toBe(true);
    expect(isNavActive('/postepy', '/learn')).toBe(false);
  });

  it('nie zaznacza zakładki po samym przedrostku nazwy', () => {
    expect(isNavActive('/ustawienia-inne', '/ustawienia')).toBe(false);
  });
});

describe('tryby treningu', () => {
  it('ma pięć unikalnych trybów i nie znajduje nieznanego', () => {
    expect(new Set(TRAINING_MODES.map((mode) => mode.slug)).size).toBe(5);
    expect(findTrainingMode('tryb-audio')?.title).toBe('Tryb audio');
    expect(findTrainingMode('nieznany')).toBeUndefined();
  });
});
