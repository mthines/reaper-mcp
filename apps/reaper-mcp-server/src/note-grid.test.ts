import { readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { describe, it, expect } from 'vitest';
import { fingerable, noteGrid } from './note-grid.js';
import { bassStats } from './bass-stats.js';
import { parseSmf } from './smf.js';
import { registerNoteGridTools } from './tools/note-grid.js';

const grid = (body: string, head = 'meter: 4/4\nstep: 1/8') => `${head}\nbass | ${body} |`;
const pitches = (part: { hits: { pitch: number }[] }) => part.hits.map((h) => h.pitch);
/** [beat, length, pitch] per note, rounded */
const at = (notes: { start: number; length: number; pitch: number }[]) =>
  notes.map((n) => [n.start, n.length, n.pitch].map((v) => Math.round(v * 1000) / 1000));

describe('noteGrid', () => {
  it('plays degrees from the chord of each bar: thirds follow the chord, b3 is fixed', () => {
    const part = noteGrid(grid("1 . 3 . 5 . 1' . | 1 . 3 . b3 . 7 ."), { chords: ['Em', 'C'] });
    // Em on E1: E G B E2. C on C2: C E Eb B
    expect(pitches(part)).toEqual([28, 31, 35, 40, 36, 40, 39, 47]);
    expect(part).toMatchObject({ bars: 2, lengthBeats: 8, chords: ['Em', 'C'], warnings: [] });
  });

  it('plays the bass note of a slash chord as 1 and the dominant seventh flat', () => {
    expect(pitches(noteGrid(grid('1 . 7 . . . . .'), { chords: ['D7/F#'] }))).toEqual([30, 48]) // F#1, then the C above D2;
  });

  it('restarts a block\'s own chords with each block and runs the caller\'s through the whole part', () => {
    const block = (chords: string) => '```note-grid\nmeter: 4/4\nstep: 1/4\nchords: ' + chords + '\nbass | 1 . . . |\n```';
    const source = `${block('A C')}\n${block('G B')}`;
    expect(noteGrid(source).chords).toEqual(['A', 'G']);
    expect(noteGrid(source, { chords: ['E', 'F', 'D'] }).chords).toEqual(['E', 'F']);
    expect(noteGrid(grid('1 . . . . . . .', 'meter: 4/4\nstep: 1/8\nrepeat: 3'), { chords: ['E', 'F'] }).chords).toEqual(['E', 'F', 'E']);
  });

  it('holds, mutes and ghosts notes', () => {
    const part = noteGrid(grid('1 - - x 5:mute . 1X .'), { chords: ['E'] });
    expect(at(part.notes)).toEqual([[0, 1.48, 28], [1.5, 0.108, 28], [2, 0.23, 35], [3, 0.48, 28]]);
    expect(part.hits[1].velocity).toBeLessThanOrEqual(40);
    expect(part.hits[3].velocity).toBeGreaterThanOrEqual(112);
    expect(part.warnings).toEqual(['no keyswitch for mute: only the note length or legato shows it']);
  });

  it('writes a keyswitch before its note and overlaps a slide into the note before', () => {
    const part = noteGrid(grid('1 5:slide . . . . . .'), { chords: ['E'], keyswitches: { slide: 12 } });
    expect(at(part.notes)).toEqual([[0, 0.51, 28], [0.48, 0.02, 12], [0.5, 0.48, 35]]);
    expect(part.hits).toHaveLength(2);
    expect(part.warnings).toEqual([]);
  });

  it('reads #4 as a degree and a spaced # as a comment', () => {
    const part = noteGrid(grid('1 . . . . . . . | #4 . . . . . . .'), { chords: ['E'] });
    expect([part.bars, pitches(part)]).toEqual([2, [28, 34]]);
    expect(noteGrid(`${grid('1 . . . . . . .')} # the turn`, { chords: ['E'] }).bars).toBe(1);
  });

  it('switches a latching keyswitch back once, before the first plain note', () => {
    const part = noteGrid(grid('1:mute 1 1 . . . . .'), { chords: ['E'], keyswitches: { mute: 12, normal: 13 } });
    expect(part.notes.map((n) => n.pitch)).toEqual([12, 28, 13, 28, 28]);
  });

  it('switches a latching keyswitch back before an articulation that has none of its own', () => {
    const part = noteGrid(grid('1:mute 1:hammer 1 . . . . .'), { chords: ['E'], keyswitches: { mute: 12, normal: 13 } });
    expect(part.notes.map((n) => n.pitch)).toEqual([12, 28, 13, 28, 28]);
  });

  it('keeps notes on the instrument and says how many it moved', () => {
    const part = noteGrid(grid("5, . 1''' . . . . ."), { chords: ['E'], low: 28, high: 55 });
    expect(pitches(part)).toEqual([35, 52]);
    expect(part.warnings).toEqual(['2 notes fell outside 28-55 and were moved by octaves']);
    expect(pitches(noteGrid(grid('5, . . . . . . .'), { chords: ['E'], low: 23 }))).toEqual([23]); // five-string: the low B is there
  });

  it.each([
    ['a wrong step count', grid('1 . . .'), { chords: ['E'] }, /has 4 steps/],
    ['a token that is no degree', grid('1 8 . . . . . .'), { chords: ['E'] }, /"8" is not/],
    ['an unknown articulation', grid('1:bend . . . . . . .'), { chords: ['E'] }, /":bend"/],
    ['a hold with no note', grid('. - . . . . . .'), { chords: ['E'] }, /holds no note/],
    ['no chords', grid('1 . . . . . . .'), {}, /no chords/],
    ['a chord it cannot read', grid('1 . . . . . . .'), { chords: ['H'] }, /"H" is not a chord/],
    ['a second voice', `${grid('1 . . . . . . .')}\nbass2 | 1 . . . . . . . |`, { chords: ['E'] }, /one lane/],
    ['a keyswitch inside the range', grid('1 . . . . . . .'), { chords: ['E'], keyswitches: { mute: 30 } }, /inside the playing range/],
  ])('refuses %s', (_, source, options, message) => {
    expect(() => noteGrid(source, options)).toThrow(message);
  });
});

describe('guitar chords', () => {
  const guitar = { instrument: 'guitar' as const, chords: ['E'] };

  it('plays joined degrees together, held and cut as one, with one keyswitch', () => {
    const part = noteGrid(grid("1+5+1':mute 1+5+1' - . . . . ."), { ...guitar, keyswitches: { mute: 24 } });
    expect(at(part.notes)).toEqual([
      [0, 0.02, 24], [0, 0.23, 40], [0, 0.23, 47], [0, 0.23, 52],
      [0.5, 0.98, 40], [0.5, 0.98, 47], [0.5, 0.98, 52],
    ]);
    expect(new Set(part.hits.slice(3).map((h) => h.velocity)).size).toBe(1);
  });

  it('tunes every string with low: a drop tuning reaches lower', () => {
    expect(pitches(noteGrid(grid('1+5 . . . . . . .'), { instrument: 'guitar', chords: ['D'], low: 38 }))).toEqual([38, 45]);
  });

  it('knows what one hand can hold', () => {
    const standard = [40, 45, 50, 55, 59, 64];
    expect(fingerable([40, 47, 52], standard)).toBe(true); // power chord
    expect(fingerable([48, 52, 55, 60, 64], standard)).toBe(true); // open C
    expect(fingerable([40, 41], standard)).toBe(false); // both only on the low string
    expect(fingerable([40, 45, 50, 55, 59, 64, 67], standard)).toBe(false); // seven notes, six strings
    expect(() => noteGrid(grid("1+b2 . . . . . . ."), guitar)).toThrow(/no hand can hold "1\+b2"/);
  });
});

describe('bassStats', () => {
  it('measures the bass checklist over the chords and the kick', () => {
    // Two bars of E. Bar 1: held root, octave, ghost, fifth, then a run in the last beat. Bar 2: two low roots
    const part = noteGrid(grid("1 - - - 1' - x . . . . . . . . . | 1 . . . . . . . 1 . . . . . . .",
      'meter: 4/4\nstep: 1/16'), { chords: ['E'] });
    const stats = bassStats(part.hits, { barStarts: part.barStarts, end: part.lengthBeats }, { kick: [0, 4, 7], guitar: [1] });
    expect(stats).toMatchObject({
      'lock.kick': 0.5, // of E1, E2, E1, E1 the ones at beats 0 and 4
      'lock.guitar': 0.25, // only the E2 at beat 1
      'register.octaves': 8, // E1→E2 and E2→E1, per 8 of 2 bars
      'register.low': 0,
      'notes.root': 1,
      'technique.ghosts': 0.5,
      'length.short': 0.5, // the two 16ths of bar 2
      'fills.per_8_bars': 0,
      'density.per_bar': 2.5,
    });
  });

  it('counts a moving run as a fill only when no other bar plays it in the same place', () => {
    const run = '1 . . . . . . . . . . . 1 b3 4 5';
    const same = noteGrid(grid(`${run} | ${run}`, 'meter: 4/4\nstep: 1/16'), { chords: ['E'] });
    const other = noteGrid(grid(`1 . . . . . . . . . . . . . . . | ${run}`, 'meter: 4/4\nstep: 1/16'), { chords: ['E'] });
    const fills = (part: typeof same) => bassStats(part.hits, { barStarts: part.barStarts, end: part.lengthBeats })['fills.per_8_bars'];
    expect(fills(same)).toBe(0);
    expect(fills(other)).toBe(4);
    expect(bassStats(other.hits, { barStarts: other.barStarts, end: other.lengthBeats })).toMatchObject({ 'fills.length': 1 });
  });
});

describe('note_grid_to_midi', () => {
  it('writes the file and reports the characteristics', async () => {
    let handler!: (args: Record<string, unknown>) => Promise<{ content: { text: string }[]; isError?: boolean }>;
    registerNoteGridTools({ tool: (...args: unknown[]) => { handler = args.at(-1) as typeof handler; } } as unknown as McpServer);
    const path = join(tmpdir(), `note-grid-${process.pid}.mid`);
    try {
      const res = await handler({ grid: grid('1 . 5 . . . . .'), chords: 'Am | F', outputPath: path });
      expect(res.isError).toBeUndefined();
      const report = JSON.parse(res.content[0].text);
      expect(report).toMatchObject({ bars: 1, notes: 2, chords: ['Am'], characteristics: { 'notes.root': 0.5 } });
      expect(parseSmf(await readFile(path)).tracks[0].notes.map((n) => n.pitch)).toEqual([33, 40]);
      expect((await handler({ grid: grid('1 . . . . . . .') })).isError).toBe(true);
    } finally {
      await rm(path, { force: true });
    }
  });
});
