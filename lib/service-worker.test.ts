import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

type Strategy = 'static' | 'page' | 'network';
type Sandbox = {
  strategyFor: (request: { url: string; method: string; mode: string }, origin: string) => Strategy;
};

const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const sandbox = { URL, self: { addEventListener: () => {} } };
runInNewContext(source, sandbox);
const { strategyFor } = sandbox as unknown as Sandbox;

const ORIGIN = 'http://localhost:3000';
const ask = (path: string, mode = 'cors', method = 'GET') =>
  strategyFor({ url: new URL(path, ORIGIN).href, method, mode }, ORIGIN);

describe('service worker', () => {
  it('zapisuje tylko pliki statyczne', () => {
    expect(ask('/_next/static/chunks/app.js')).toBe('static');
    expect(ask('/icons/icon-192.png')).toBe('static');
  });

  it('stron nigdy nie zapisuje', () => {
    expect(ask('/learn', 'navigate')).toBe('page');
    expect(ask('/ustawienia', 'navigate')).toBe('page');
  });

  it('nie dotyka API, danych RSC, POST ani innych domen', () => {
    expect(ask('/api/progress')).toBe('network');
    expect(ask('/learn?_rsc=abc')).toBe('network');
    expect(ask('/_next/static/x.js', 'cors', 'POST')).toBe('network');
    expect(ask('https://example.clerk.accounts.dev/v1/client')).toBe('network');
  });
});
