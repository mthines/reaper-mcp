import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compare, permutationP, sd } from './stats.mjs';
import { barsOf, copyCheck, notesOf, onsets } from './midi.mjs';
import { buildReport, toMarkdown } from './report.mjs';
import { bassMeasures, hitsOf, playable, synthStats } from '../bass-influences/measures.mjs';
import { connection } from '../composition-influences/measures.mjs';
import { drumMeasures } from '../drum-influences/measures.mjs';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('statistics on two small arms', () => {
  near(sd([2, 4, 4, 4, 5, 5, 7, 9]), Math.sqrt(32 / 7));
  near(permutationP([1, 2, 3], [4, 5, 6]), 2 / 20);
  near(permutationP([1, 2, 3, 4], [5, 6, 7, 8]), 2 / 70);
});

test('a difference counts only when it is larger than the run-to-run variation, in the expected direction', () => {
  const high = [9, 10, 11, 10, 9, 11];
  const low = [1, 2, 3, 2, 1, 3];
  assert.equal(compare(high, low, '>').verdict, 'pass');
  assert.equal(compare(high, low, '<').verdict, 'FAIL: opposite');
  assert.equal(compare([1, 9, 2, 8, 3, 9], [1, 8, 2, 7, 3, 8], '>').verdict, 'WEAK: expected direction, within run-to-run variation');
  assert.equal(compare(low, low, '>').verdict, 'FAIL: not in the expected direction');
  assert.equal(compare(high, low, 'same').verdict, 'FAIL: differs');
  assert.equal(compare(low, low, 'same').verdict, 'pass: no clear difference');
  assert.equal(compare([], low, 'same').verdict, 'FAIL: no data');
  assert.equal(compare(high, [], '>').verdict, 'FAIL: no data');
});

test('notes are placed from the item position, and a hit just before a bar line belongs to that bar', () => {
  const o = { tempo: 90, tracks: [{ items: [{ position: (4 * 60) / 90, notes: [{ startPosition: -0.02, pitch: 36, velocity: 100 }, { startPosition: 1, pitch: 38, velocity: 9, muted: true }] }] }] };
  const bars = barsOf(notesOf(o), 4, 2);
  assert.deepEqual(bars.map((b) => b.length), [0, 1]);
  assert.equal(bars[1][0].pos, 0);
});

test('the copy check finds bars and whole blocks taken from stored patterns', () => {
  const bar = (...hits) => onsets(hits.map(([pos, pitch]) => ({ pos, pitch })));
  const a = bar([0, 36], [2, 38]);
  const b = bar([0, 36], [3, 38]);
  const fresh = bar([0, 36], [1, 36], [2, 38]);
  const blocks = [{ name: 'verse', bars: [a, b] }];
  assert.deepEqual(copyCheck([fresh, fresh], blocks).wholeBlocks, []);
  const pasted = copyCheck([fresh, a, b, bar()], blocks);
  assert.deepEqual(pasted.wholeBlocks, ['verse']);
  assert.equal(pasted.copiedBars, 2);
  assert.equal(pasted.playedBars, 3);
  near(pasted.copiedShare, 2 / 3);
  near(copyCheck([fresh], blocks).nearest, 2 / 3);
});

test('the report compares the arms the case names and tallies each blind judge', () => {
  const spec = {
    name: 'c',
    arms: [{ id: 'a' }, { id: 'b' }],
    measures: [{ id: 'm', label: 'M', of: (o) => o.m }],
    expectations: [{ arm: 'a', against: 'b', measure: 'm', direction: '>' }],
    checks: [{ id: 'big', label: 'Big', of: (o) => o.m > 5 }],
    judges: [{ id: 'j', label: 'J', votes: 3, expected: { a: 'x' } }],
  };
  const run = (arm, n, m, votes) => ({ arm, run: n, ok: true, output: { m }, judges: votes && { j: votes } });
  const runs = [run('a', 1, 10, ['x', 'x', 'y']), run('a', 2, 11, ['x', 'y', 'neither']), run('b', 1, 1), run('b', 2, 2), { arm: 'b', run: 3, ok: false, output: {} }];
  const report = buildReport(spec, runs);
  assert.equal(report.arms.a.measures.m.mean, 10.5);
  assert.deepEqual(report.arms.b, { runs: 2, failedRuns: 1, measures: { m: { mean: 1.5, sd: 0.707, values: [1, 2] } }, checks: { big: '0/2' } });
  assert.deepEqual(report.judges.j.a, { parts: { x: 1, split: 1 }, votes: { x: 3, y: 2, neither: 1 }, expected: 'x' });
  assert.equal(report.expectations[0].verdict, 'WEAK: expected direction, within run-to-run variation');
});

test('a target counts as followed only when the baseline did not already meet it', () => {
  const measures = ['met', 'already', 'missed', 'broke'].map((id) => ({ id, label: id, of: (o) => o[id] }));
  const spec = {
    name: 'c', arms: [{ id: 'none' }, { id: 'with' }], measures, expectations: [],
    targets: [{ id: 'x', baseline: 'none', judged: 'with', columns: [{ label: 'none', arm: 'none' }, { label: 'with', arm: 'with' }],
      rows: measures.map((m) => ({ measure: m.id, range: [2, 4], evidence: 'user' })) }],
  };
  const run = (arm, n, output) => ({ arm, run: n, ok: true, output });
  const report = buildReport(spec, [
    run('none', 1, { met: 0, already: 3, missed: 0, broke: 3 }), run('none', 2, { met: 5, already: 2, missed: 0, broke: 3 }),
    run('with', 1, { met: 2, already: 4, missed: 1, broke: 5 }), run('with', 2, { met: 4, already: 3, missed: 5, broke: 1 }),
  ]);
  assert.deepEqual(report.targets[0].rows.map((r) => r.verdict), ['followed', 'default', 'ignored', 'lost']);
  assert.deepEqual(report.targets[0].rows[0].columns, { none: { mean: 2.5, inRange: 0 }, with: { mean: 3, inRange: 1 } });
  assert.match(toMarkdown(spec, report), /\| `met` \| 2\.\.4 \| user \| 2\.5 \(0%\) \| 3 \(100%\) \| followed \|/);
});

test('the drum case measures every measurable row of the shared and drum checklists', () => {
  const ids = drumMeasures(() => ({})).map((m) => m.id);
  assert.equal(ids.length, 37);
  assert.ok(['rhythm.cross_bars', 'fills.per_8_bars', 'fills.speed', 'cymbal.accents'].every((id) => ids.includes(id)));
  assert.ok(!ids.includes('kick.riff'));
});

test('a run with no figure for a measure is left out of its mean and targets, not counted as a miss', () => {
  const spec = {
    name: 'x', arms: [{ id: 'a' }], expectations: [], measures: [{ id: 'm', label: 'm', of: (o) => o.m }],
    targets: [{ id: 't', baseline: 'a', judged: 'a', columns: [{ label: 'a', arm: 'a' }], rows: [{ measure: 'm', range: [1, 1] }] }],
  };
  const report = buildReport(spec, [{ arm: 'a', run: 1, ok: true, output: { m: 1 } }, { arm: 'a', run: 2, ok: true, output: {} }]);
  assert.deepEqual(report.arms.a.measures.m, { mean: 1, sd: 0, values: [1] });
  assert.deepEqual(report.targets[0].rows[0].columns.a, { mean: 1, inRange: 1 });
});

test('the bass measures merge the two bass tracks, count which plays where, and check the bass guitar alone', () => {
  const ids = bassMeasures(() => ({}), [], {}).map((m) => m.id);
  assert.ok(['lock.kick', 'lock.guitar', 'synth.soft', 'synth.layered'].every((id) => ids.includes(id)));
  assert.ok(!ids.includes('slides.per_8_bars') && !ids.includes('technique.hand'));
  const note = (startPosition, pitch, duration = 0.5) => ({ startPosition, pitch, duration, velocity: 100 });
  const output = (bass, synth = []) => ({ tempo: 90, tracks: [['Bass', bass], ['Synth Bass', synth]]
    .map(([name, notes]) => ({ name, items: [{ position: 0, notes }] })) });
  // A synth note doubling the bass guitar counts once; one a hair before bar 2 belongs to bar 2's chord
  const both = output([note(0, 28)], [note(0.01, 40), note(3.98, 36)]);
  assert.deepEqual(hitsOf(both, [4, 0]).map((h) => [h.pitch, h.root]), [[28, 4], [36, 0]]);
  // Synth bass in two of the eight verse bars, over the bass guitar in one bar of sixteen
  assert.deepEqual(synthStats(both), { 'synth.soft': 0.25, 'synth.heavy': 0, 'synth.layered': 0.0625 });
  assert.ok(playable(output([note(0, 28), note(0.5, 35)], [note(0, 28, 8), note(0.5, 35, 8)])));
  assert.ok(!playable(output([note(0, 28, 2), note(0.5, 35)])));
  assert.ok(!playable(output([note(0, 19)])));
});

test('the connection measures read the guitar technique from its keyswitch and count stops the band shares', () => {
  const note = (startPosition, pitch, duration = 0.25) => ({ startPosition, pitch, duration, velocity: 100 });
  const track = (name, notes) => ({ name, items: [{ position: 0, notes }] });
  // Muted chug at beat 0, slide at beat 1, picked at beat 2; the guitar rests 0.25-1, 1.25-2. A live writer put a
  // keyswitch 0.06 beats ahead of its note
  const guitar = [note(0, 24, 0.02), note(0.02, 33), note(0.94, 25, 0.02), note(1, 40), note(2, 45)];
  const out = { tempo: 110, tracks: [track('Guitar', guitar), track('Bass', [note(0, 33), note(1.5, 33)]), track('Drums', [note(0, 36), note(2.5, 36)])] };
  const c = connection(out);
  assert.equal(c['kick.on_chugs'], 0.5);
  assert.equal(c['bass.follows'], 0.5);
  assert.equal(c['guitar.palm_mutes'], 1 / 3);
  assert.equal(c['technique.changes'], 2 / 16);
  // Of the two silences, the bass plays inside the second
  assert.equal(c['stops.per_8_bars'], 0.5);
  // A bass note ringing into the first one takes that stop away too
  const ringing = { ...out, tracks: [out.tracks[0], track('Bass', [note(0, 33, 0.75), note(1.5, 33)]), out.tracks[2]] };
  assert.equal(connection(ringing)['stops.per_8_bars'], 0);
});
