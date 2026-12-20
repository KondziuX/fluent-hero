import { describe, expect, it } from 'vitest';
import {
  checkDatabaseTarget,
  getDbEndpointId,
  parseAllowedEndpoints,
} from './db-guard';

// Wszystkie adresy poniżej są wymyślone (przykładowe).
const DEV_URL =
  'postgresql://user:secret@ep-dev-test-111111-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require';
const DEV_URL_DIRECT =
  'postgresql://user:secret@ep-dev-test-111111.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require';
const PROD_URL =
  'postgresql://user:secret@ep-prod-live-999999-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require';

describe('getDbEndpointId', () => {
  it('wyciąga endpoint i usuwa sufiks -pooler', () => {
    expect(getDbEndpointId(DEV_URL)).toBe('ep-dev-test-111111');
    expect(getDbEndpointId(DEV_URL_DIRECT)).toBe('ep-dev-test-111111');
  });

  it('zwraca null dla pustego lub błędnego adresu', () => {
    expect(getDbEndpointId(undefined)).toBeNull();
    expect(getDbEndpointId('')).toBeNull();
    expect(getDbEndpointId('to nie jest url')).toBeNull();
  });
});

describe('parseAllowedEndpoints', () => {
  it('rozdziela po przecinku, przycina i normalizuje', () => {
    expect(parseAllowedEndpoints(' EP-A-1 , ep-b-2-pooler ,, ')).toEqual([
      'ep-a-1',
      'ep-b-2',
    ]);
  });

  it('pusta wartość daje pustą listę', () => {
    expect(parseAllowedEndpoints(undefined)).toEqual([]);
    expect(parseAllowedEndpoints('  ')).toEqual([]);
  });
});

describe('checkDatabaseTarget', () => {
  it('przepuszcza dozwolony endpoint (pooled i direct)', () => {
    expect(checkDatabaseTarget(DEV_URL, 'ep-dev-test-111111')).toEqual({
      ok: true,
      endpoint: 'ep-dev-test-111111',
    });
    expect(checkDatabaseTarget(DEV_URL_DIRECT, 'ep-dev-test-111111').ok).toBe(true);
  });

  it('blokuje endpoint spoza listy (produkcja)', () => {
    const result = checkDatabaseTarget(PROD_URL, 'ep-dev-test-111111');
    expect(result.ok).toBe(false);
  });

  it('blokuje, gdy lista dozwolonych jest pusta (domyślnie odmawia)', () => {
    expect(checkDatabaseTarget(DEV_URL, undefined).ok).toBe(false);
    expect(checkDatabaseTarget(DEV_URL, '').ok).toBe(false);
  });

  it('blokuje pusty lub błędny DATABASE_URL', () => {
    expect(checkDatabaseTarget(undefined, 'ep-dev-test-111111').ok).toBe(false);
    expect(checkDatabaseTarget('xyz', 'ep-dev-test-111111').ok).toBe(false);
  });

  it('wymaga dokładnego dopasowania, a nie prefiksu', () => {
    // "ep-dev-test-11111" jest prefiksem "ep-dev-test-111111", ale to inny endpoint.
    expect(checkDatabaseTarget(DEV_URL, 'ep-dev-test-11111').ok).toBe(false);
  });

  it('komunikat błędu nie zawiera hasła ani pełnego adresu', () => {
    const result = checkDatabaseTarget(PROD_URL, 'ep-dev-test-111111');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).not.toContain('secret');
      expect(result.reason).not.toContain('postgresql://');
      expect(result.reason).not.toContain('aws.neon.tech');
    }
  });
});
