import { describe, expect, it } from 'vitest';
import { MEASURED_COMMANDS, measurementOf } from '../lib/commands.js';
import { DRAWER_EXAMPLES, EDIT_EXAMPLES, MEASUREMENT_EXAMPLES, SNAPSHOT_EXAMPLES } from './examples.js';
import { editKindOf, editViewOf } from '../features/edit-views/index.js';
import { DEMO_CALLS } from './demo-calls.js';
import { createDemo, seededRandom } from './demo.js';

// The stories draw these examples, so a new measuring command or view state without one is missing from Storybook
describe('the examples the stories draw', () => {
  it('cover every measuring command, each drawn as a result', () => {
    const shown = new Set(MEASUREMENT_EXAMPLES.filter((x) => measurementOf(x.entry) !== null).map((x) => x.entry.c));
    expect([...shown].sort()).toEqual([...MEASURED_COMMANDS].sort());
  });

  it('show each measurement with a previous call to compare against', () => {
    const compared = new Set(
      MEASUREMENT_EXAMPLES.filter((x) => x.history.some((h) => h.n < x.entry.n && measurementOf(h) !== null)).map((x) => x.entry.c),
    );
    expect([...compared].sort()).toEqual([...MEASURED_COMMANDS].sort());
  });

  it('cover every kind of edit view, each drawn', () => {
    const drawn = new Set(EDIT_EXAMPLES.filter((x) => editViewOf(x.entry) !== null).map((x) => editKindOf(x.entry.c)));
    expect([...drawn].sort()).toEqual(['changes', 'envelope', 'fxChain', 'lanes', 'midi', 'midiStats', 'mixer', 'modulation', 'pins', 'plan', 'record', 'render', 'routing', 'stretch', 'timeline']);
    expect(EDIT_EXAMPLES.every((x) => editViewOf(x.entry) !== null)).toBe(true);
  });

  it('cover every command with an edit view, each drawn as one', () => {
    const drawn = new Set(EDIT_EXAMPLES.filter((x) => editViewOf(x.entry) !== null).map((x) => x.entry.c));
    // Every command the log can show is in DEMO_CALLS, so these are all the commands with a view
    const withView = Object.keys(DEMO_CALLS).filter((c) => editKindOf(c) !== undefined);
    expect(withView.length).toBeGreaterThan(100);
    expect(withView.filter((c) => !drawn.has(c))).toEqual([]);
  });

  it('show the Snapshots view in every request state, blocked, empty and before the list arrives', () => {
    const states = new Set(SNAPSHOT_EXAMPLES.map((x) => (x.request ? (x.request.state === 'done' ? `done-${x.request.result.ok}` : x.request.state) : 'none')));
    expect([...states].sort()).toEqual(['done-false', 'done-true', 'lost', 'none', 'pending']);
    expect(SNAPSHOT_EXAMPLES.some((x) => x.blocked)).toBe(true);
    expect(SNAPSHOT_EXAMPLES.some((x) => x.feed?.snapshots.length === 0)).toBe(true);
    expect(SNAPSHOT_EXAMPLES.some((x) => x.feed === null)).toBe(true);
    expect(SNAPSHOT_EXAMPLES.some((x) => x.saveForm?.confirm)).toBe(true);
  });

  it('show the drawer for a failed call and a successful one', () => {
    expect(DRAWER_EXAMPLES.some((x) => !x.entry.ok && x.entry.e)).toBe(true);
    expect(DRAWER_EXAMPLES.some((x) => x.entry.ok)).toBe(true);
  });
});

describe('the ?demo tour', () => {
  it('has an example for every command it marks as drawn by one', () => {
    const drawn = new Set([...MEASUREMENT_EXAMPLES, ...EDIT_EXAMPLES, ...DRAWER_EXAMPLES].map((x) => x.entry.c));
    const missing = Object.entries(DEMO_CALLS).filter(([c, call]) => call === 'example' && !drawn.has(c)).map(([c]) => c);
    expect(missing).toEqual([]);
  });

  it('logs a call of every command, each tool once at least', () => {
    const { log = [] } = createDemo({ tour: true, random: seededRandom(1) }).tick();
    const logged = new Set(log.map((e) => e.c));
    expect(Object.keys(DEMO_CALLS).filter((c) => !logged.has(c))).toEqual([]);
  });

  // Without the tour every call is a random one; with it, half of them are the examples'
  it.each([false, true])('read-only refuses edits but lets a plan preview through, as the bridge does (tour: %s)', (tour) => {
    const demo = createDemo({ tour, random: seededRandom(1) });
    const before = demo.tick().status.commands;
    demo.set('cfg_readonly', true);
    const refused = new Map<string, Set<boolean>>();
    for (let i = 0; i < 4000; i++) {
      for (const e of demo.tick().status.recent) {
        if (e.n > before) refused.set(e.c, (refused.get(e.c) ?? new Set()).add(/^Read-only mode/.test(e.e ?? '')));
      }
    }
    expect([...(refused.get('run_plan') ?? [])]).toEqual([false]);
    expect([...(refused.get('add_fx') ?? [])]).toEqual([true]);
    if (tour) expect([...(refused.get('align_audio_to_guide') ?? [])]).toEqual([true]);
  });

  it('logs the calls in time order, newest first', () => {
    const { log = [] } = createDemo({ tour: true, random: seededRandom(1) }).tick();
    expect(log.every((e, i) => i === 0 || log[i - 1].t >= e.t)).toBe(true);
  });
});
