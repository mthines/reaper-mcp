import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { livenessReporter, LIVENESS_SETTLE_MS } from './liveness-report.js';
import type { Liveness } from './status.js';

describe('livenessReporter', () => {
  let reports: Liveness[];
  beforeEach(() => {
    vi.useFakeTimers();
    reports = [];
  });
  afterEach(() => vi.useRealTimers());

  const reporter = () => livenessReporter((s) => reports.push(s));
  const wait = (ms: number) => vi.advanceTimersByTime(ms);

  it('reports nothing for a flap: live to stale and back inside the settle window', () => {
    const r = reporter();
    r.observe('live');
    for (let i = 0; i < 50; i++) {
      r.observe('stale');
      wait(LIVENESS_SETTLE_MS - 1);
      r.observe('live');
      wait(LIVENESS_SETTLE_MS * 2);
    }
    expect(reports).toEqual([]);
  });

  it('reports a stale that holds past the window once, and the recovery once', () => {
    const r = reporter();
    r.observe('live');
    r.observe('stale');
    wait(LIVENESS_SETTLE_MS);
    wait(60_000); // still stale: no second report
    r.observe('live');
    wait(LIVENESS_SETTLE_MS);
    expect(reports).toEqual(['stale', 'live']);
  });

  it('reports a stale that turns offline as offline, not as two changes of the same outage twice', () => {
    const r = reporter();
    r.observe('live');
    r.observe('stale');
    wait(LIVENESS_SETTLE_MS);
    r.observe('offline');
    wait(LIVENESS_SETTLE_MS);
    expect(reports).toEqual(['stale', 'offline']);
  });

  it('does not count the page starting up offline, only a bridge that was live once', () => {
    const r = reporter();
    r.observe('offline');
    wait(LIVENESS_SETTLE_MS * 3);
    r.observe('stale');
    wait(LIVENESS_SETTLE_MS * 3);
    expect(reports).toEqual([]);
    r.observe('live');
    r.observe('offline');
    wait(LIVENESS_SETTLE_MS);
    expect(reports).toEqual(['offline']);
  });

  it('reports nothing once stopped', () => {
    const r = reporter();
    r.observe('live');
    r.observe('stale');
    r.stop();
    wait(LIVENESS_SETTLE_MS * 2);
    expect(reports).toEqual([]);
  });
});
