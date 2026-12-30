import { readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { describe, it, expect } from 'vitest';
import { drumGrid } from './drum-grid.js';
import { parseSmf } from './smf.js';
import { registerDrumGridTools } from './tools/drum-grid.js';

/** [beat, pitch] per note, beats rounded to 4 decimals */
const at = (notes: { start: number; pitch: number }[]) => notes.map((n) => [Math.round(n.start * 1e4) / 1e4, n.pitch]);

const block = (body: string) => '```drum-grid\n' + body + '\n```';

describe('drumGrid', () => {
  it('places straight 16ths on the kit map and across bars', () => {
    const part = drumGrid('meter: 4/4\nstep: 1/16\nkick  | x... .... ..x. .... | x... .... .... .... |\nsnare | .... x... .... x... | .... .... .... ...x |', {
      noteMap: { kick: 24, snare: 26 },
    });
    expect(at(part.notes)).toEqual([[0, 24], [1, 26], [2.5, 24], [3, 26], [4, 24], [7.75, 26]]);
    expect(part).toMatchObject({ bars: 2, lengthBeats: 8, lanes: { kick: 3, snare: 3 } });
  });

  it('places triplets and odd meters, and chains blocks with repeats', () => {
    const source = [
      'Verse, then a triplet turn.',
      block('meter: 7/8\nstep: 1/8\nrepeat: 2\nkick | x..x... |'),
      block('meter: 4/4\nstep: 1/8t\nsnare | x.. .x. ..x ... |'),
    ].join('\n');
    const part = drumGrid(source);
    expect(at(part.notes)).toEqual([[0, 36], [1.5, 36], [3.5, 36], [5, 36], [7, 38], [8.3333, 38], [9.6667, 38]]);
    expect(part.bars).toBe(3);
    expect(part.lengthBeats).toBe(11);
    expect(part.sections).toEqual([{ meter: '7/8', step: '1/8', bars: 2 }, { meter: '4/4', step: '1/8t', bars: 1 }]);
  });

  it('draws velocities inside each symbol range, with per-lane overrides', () => {
    const source = 'meter: 4/4\nstep: 1/16\nrepeat: 8\nvelocity: x=80-90 g=20-30\nvelocity.hat_closed: x=50-55\nsnare | X..g x..o .... .... |\nhat_closed | x... x... x... x... |';
    const part = drumGrid(source, { seed: 7 });
    const vel = (pitch: number, beatInBar: number) => part.notes.filter((n) => n.pitch === pitch && n.start % 4 === beatInBar).map((n) => n.velocity);
    for (const [pitch, beat, lo, hi] of [[38, 0, 112, 127], [38, 0.75, 20, 30], [38, 1, 80, 90], [38, 1.75, 62, 80], [42, 2, 50, 55]]) {
      expect(vel(pitch, beat).every((v) => v >= lo && v <= hi), `${pitch}@${beat}: ${vel(pitch, beat)}`).toBe(true);
    }
    expect(new Set(vel(38, 0.75)).size).toBeGreaterThan(1);
    expect(drumGrid(source, { seed: 7 }).notes).toEqual(part.notes);
    expect(drumGrid(source, { seed: 8 }).notes).not.toEqual(part.notes);
  });

  it('shifts a lane by its timing in milliseconds', () => {
    const source = 'meter: 4/4\nstep: 1/4\ntiming.snare: +20..+20\nsnare | .x.x |\nkick | x.x. |';
    expect(at(drumGrid(source, { bpm: 120 }).notes)).toEqual([[0, 36], [1.04, 38], [2, 36], [3.04, 38]]);
    expect(() => drumGrid(source)).toThrow(/pass bpm/);
  });

  it('writes a flam as a soft grace note and a double as two halves of the step', () => {
    const part = drumGrid('meter: 4/4\nstep: 1/8\nsnare | ..f. r... |');
    expect(at(part.notes)).toEqual([[0.95, 38], [1, 38], [2, 38], [2.25, 38]]);
    expect(part.notes[0].velocity).toBeLessThanOrEqual(40);
    expect(part.notes[1].velocity).toBeGreaterThanOrEqual(90);
  });

  it('alternates a lane with two notes on fast hits and starts over after a gap', () => {
    const part = drumGrid('meter: 4/4\nstep: 1/16\nkick | xxx. .... x... x... |', { noteMap: { kick: [24, 23] } });
    expect(part.notes.map((n) => n.pitch)).toEqual([24, 23, 24, 24, 24]);
  });

  it.each([
    ['meter: 4/4\nstep: 1/16\nkick | x... |', /bar 1 has 4 steps.*has 16/],
    ['meter: 4/4\nstep: 1/16\ngong | x... .... .... .... |', /no "gong"/],
    ['meter: 7/8\nstep: 1/8t\nkick | x |', /not a whole number/],
    ['step: 1/16\nkick | x |', /no meter/],
    ['meter: 4/4\nkick | x |', /no step/],
    ['meter: 4/4\nstep: 1/4\nkick | x?.. |', /"\?" is not a symbol/],
    ['meter: 4/4\nstep: 1/4\nvelocity: x=0-200\nkick | x... |', /outside 1-127/],
    ['meter: 4/4\nstep: 1/4\nkick | x... |\nsnare | .x.. | .x.. |', /has 2 bars/],
    ['```drum-grid\nmeter: 4/4', /never closed/],
    ['meter: 4/4\nstep: 1/4\nvelocity.hat: x=10-10\nhat_closed | x... |', /velocity\.hat names no lane/],
    ['meter: 4/4\nstep: 1/4\ntiming.snar: +4\nsnare | x... |', /timing\.snar names no lane/],
  ])('refuses %j', (source, message) => {
    expect(() => drumGrid(source)).toThrow(message);
  });

  it('writes one note, the louder, when two lanes hit one pitch on the same step', () => {
    const part = drumGrid('meter: 4/4\nstep: 1/4\ncrash | g... |\ncrash_2 | X... |', { noteMap: { crash: 49, crash_2: 49 } });
    expect(part.notes).toHaveLength(1);
    expect(part.notes[0].velocity).toBeGreaterThanOrEqual(112);
  });

  it('keeps notes of one pitch from overlapping', () => {
    const part = drumGrid('meter: 4/4\nstep: 1/32\nsnare | f....................... ........ |');
    const [grace, main] = part.notes;
    // A flam on the first beat: no room before it, so the main hit lands just after the grace note
    expect(grace.start).toBe(0);
    expect(main.start).toBeGreaterThan(0);
    expect(grace.start + grace.length).toBeLessThanOrEqual(main.start + 1e-9);
  });

  it.each([62.4, 70, 80, 100])('keeps a last-step stroke in order and before the bar line when %d ms late', (ms) => {
    // At 120 BPM the last 1/32 is 62.5 ms before the line: 62.4 is under half a tick before it
    for (const [symbol, count] of [['x', 1], ['f', 2], ['r', 2]] as const) {
      const { notes } = drumGrid(`meter: 4/4\nstep: 1/32\ntiming: +${ms}\nkick | ${'.'.repeat(31)}${symbol} |`, { bpm: 120 });
      const ticks = notes.map((n) => Math.round(n.start * 960));
      expect(ticks, symbol).toHaveLength(count);
      expect(ticks[0], symbol).toBeLessThanOrEqual(ticks[count - 1]);
      expect(new Set(ticks).size, symbol).toBe(count);
      expect(ticks[count - 1], symbol).toBeLessThan(4 * 960);
      if (symbol === 'f') expect(notes[0].velocity).toBeLessThan(notes[1].velocity);
    }
  });

  it('leaves the closest written hits to the bar line where they are', () => {
    const part = drumGrid(`meter: 4/4\nstep: 1/32t\nkick | ${'.'.repeat(47)}r |`);
    expect(at(part.notes)).toEqual([[3.9167, 36], [3.9583, 36]]);
  });

  it.each([
    ['ends before the bar line', 'step: 1/16\nkick | xx.. .... .... .... |'],
    ['lands within half a tick of the bar line', 'step: 1/32\ntiming: +62.4..+62.4\nkick | ........ ........ ........ .......x |'],
    ['rings past the bar line', 'step: 1/16\ntiming: +80..+80\nkick | .... .... .... ...x |'],
    ['is pushed past the bar line by its timing', 'step: 1/32\ntiming: +80..+80\nkick | ........ ........ ........ .......x |'],
  ])('writes a .mid as long as its bars when the last hit %s', async (_, body) => {
    let run!: (args: object) => Promise<unknown>;
    registerDrumGridTools({ tool: (...args: unknown[]) => { run = args[3] as typeof run; } } as unknown as McpServer);
    const outputPath = join(tmpdir(), `drum-grid-test-${process.pid}-${body.length}.mid`);
    try {
      await run({ grid: `meter: 4/4\n${body}`, bpm: 120, outputPath });
      expect(parseSmf(await readFile(outputPath)).lengthQN).toBe(4);
    } finally {
      await rm(outputPath, { force: true });
    }
  });
});
