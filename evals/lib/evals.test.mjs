import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compare, permutationP, sd } from './stats.mjs';
import { barsOf, copyCheck, notesOf, onsets } from './midi.mjs';
import { buildReport } from './report.mjs';
import { measures, renderPart } from '../drum-influences/measures.mjs';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
/** Notes as [beat, pitch, velocity] → a collected output at 120 BPM, one item at bar 1 */
const output = (notes) => ({ tempo: 120, tracks: [{ items: [{ position: 0, notes: notes.map(([startPosition, pitch, velocity = 100]) => ({ startPosition, pitch, velocity })) }] }] });
const measure = (id, o) => measures.find((m) => m.id === id).of(o);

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

test('drum measures on a part with known answers', () => {
  // Bar 1: half-time snare on 3 with two ghosts, a kick on the "a" of 1, a china, a tom run on beat 4
  // Bar 2: backbeat on 2 and 4, kick on 1 and 3, eighth hats
  const o = output([
    [0, 36], [0.75, 36], [0, 52], [1.75, 38, 30], [2, 38], [2.25, 38, 30], [3, 45], [3.25, 41],
    [4, 36], [6, 36], [5, 38], [7, 38], [4, 42], [4.5, 42], [5, 42, 70],
  ]);
  near(measure('ghosts', o), 2 / 8);
  near(measure('kick_syncopation', o), 1 / 4);
  near(measure('halftime', o), 1 / 8);
  near(measure('stacks', o), 1 / 8);
  near(measure('fill_beats', o), 1);
  near(measure('hat_sixteenths', o), 0);
  assert.match(renderPart(o), /Bar 2\n {2}kick: 1:100 3:100/);
});

test('the report compares the arms the case names and tallies the blind judge', () => {
  const spec = {
    name: 'c',
    arms: [{ id: 'a' }, { id: 'b' }],
    measures: [{ id: 'm', label: 'M', of: (o) => o.m }],
    expectations: [{ arm: 'a', against: 'b', measure: 'm', direction: '>' }],
    checks: [{ id: 'big', label: 'Big', of: (o) => o.m > 5 }],
    judge: { expected: { a: 'x' } },
  };
  const run = (arm, n, m, judge) => ({ arm, run: n, ok: true, output: { m }, judge });
  const runs = [run('a', 1, 10, ['x', 'x', 'y']), run('a', 2, 11, ['x', 'y', 'neither']), run('b', 1, 1), run('b', 2, 2), { arm: 'b', run: 3, ok: false, output: {} }];
  const report = buildReport(spec, runs);
  assert.equal(report.arms.a.measures.m.mean, 10.5);
  assert.deepEqual(report.arms.b, { runs: 2, failedRuns: 1, measures: { m: { mean: 1.5, sd: 0.707, values: [1, 2] } }, checks: { big: '0/2' } });
  assert.deepEqual(report.judge.a, { parts: { x: 1, split: 1 }, votes: { x: 3, y: 2, neither: 1 }, expected: 'x' });
  assert.equal(report.expectations[0].verdict, 'WEAK: expected direction, within run-to-run variation');
});
