import { describe, expect, it } from 'vitest';
import { fetchRecords, LoreKitHttpError } from './lorekit.js';
import { loadFailureReason, outageReporter } from './knowledge-failures.js';
import type { KnowledgeFailureReason } from '../../lib/analytics.js';

/** The reason a real fetchRecords call fails with, for a LoreKit that answers `status`, or never answers. */
async function reasonFor(answer: (() => Response) | 'unreachable' | 'not-json'): Promise<KnowledgeFailureReason> {
  const real = globalThis.fetch;
  globalThis.fetch = (async () => {
    if (answer === 'unreachable') throw new TypeError('Failed to fetch');
    if (answer === 'not-json') return new Response('<html>', { status: 200 });
    return answer();
  }) as typeof fetch;
  try {
    await fetchRecords('https://lorekit.test', 'lk_ro_x', 'built-in');
    return 'other';
  } catch (e) {
    return loadFailureReason(e);
  } finally {
    globalThis.fetch = real;
  }
}

describe('why a knowledge load failed', () => {
  it('tells a refused token, a client error, a server error, no answer and a broken answer apart', async () => {
    expect(await reasonFor(() => new Response('', { status: 401 }))).toBe('token_refused');
    expect(await reasonFor(() => new Response('', { status: 403 }))).toBe('token_refused');
    expect(await reasonFor(() => new Response('', { status: 404 }))).toBe('http_4xx');
    expect(await reasonFor(() => new Response('', { status: 503 }))).toBe('http_5xx');
    expect(await reasonFor('unreachable')).toBe('network');
    expect(await reasonFor('not-json')).toBe('parse');
  });

  it('puts anything else in other, and never carries the error text', () => {
    expect(loadFailureReason(new Error('Use a read-only LoreKit token (lk_ro_…)'))).toBe('other');
    expect(loadFailureReason(new LoreKitHttpError(502, 'LoreKit answered 502'))).toBe('http_5xx');
  });
});

describe('outageReporter', () => {
  it('sends one failure for several failed refreshes in a row, and again after a load that worked', () => {
    const sent: KnowledgeFailureReason[] = [];
    const outage = outageReporter((r) => sent.push(r));
    const down = new LoreKitHttpError(503, 'LoreKit answered 503');

    outage.failed(down);
    outage.failed(down);
    outage.failed(new TypeError('Failed to fetch')); // still the same outage, however it fails now
    expect(sent).toEqual(['http_5xx']);

    outage.loaded();
    outage.failed(new TypeError('Failed to fetch'));
    expect(sent).toEqual(['http_5xx', 'network']);
  });
});
