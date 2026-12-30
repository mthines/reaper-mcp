/**
 * Drum grids: the compact text form drum patterns are written and stored in
 * (knowledge/reference/drum-grid.md), turned into MIDI notes for one kit's note map.
 */

import type { SmfNote } from './smf.js';
import { EPS, MAX_BARS, VELOCITY, parseGrid, random, stepsPerBar } from './grid.js';

export type NoteMap = Record<string, number | number[]>;

/** General MIDI, used when the caller has no map for the kit */
export const GM_NOTE_MAP: NoteMap = {
  kick: 36, snare: 38, snare_rim: 40, side_stick: 37, clap: 39,
  hat_closed: 42, hat_pedal: 44, hat_open: 46,
  ride: 51, ride_bell: 53, crash: 49, crash_2: 57, china: 52, splash: 55, cowbell: 56,
  tom_high: 50, tom_mid: 47, tom_low: 45, tom_floor: 41,
};

/** How far before its main hit a flam's grace note lands, in beats */
const FLAM_BEATS = 0.05;
/** Consecutive hits no further apart than this alternate through a lane's note list (two feet, two hands) */
const ALTERNATE_WITHIN_BEATS = 0.25;
/** Hits of one pitch closer than this are one hit: under the closest written pair (a flam after a 1/32t step) */
const SAME_HIT_BEATS = 0.03;
/** No hit starts closer to the end of the part than this. Kept small: the room it takes from a late last stroke is
 * room the stroke before it closes, until the two merge */
const END_MARGIN_BEATS = 1 / 240;
export interface DrumPart {
  notes: SmfNote[];
  /** The hits by drum name (`key`), before the note map: what drum-stats.ts measures */
  hits: { beat: number; key: string; velocity: number }[];
  /** Beat of each bar line, the first one 0 */
  barStarts: number[];
  bars: number;
  lengthBeats: number;
  /** Hits per lane, flams and doubles included */
  lanes: Record<string, number>;
  /** One entry per block, in order: what was converted */
  sections: { meter: string; step: string; bars: number }[];
}

export interface DrumGridOptions {
  noteMap?: NoteMap;
  /** Needed only when the grid states timing in milliseconds */
  bpm?: number;
  seed?: number;
  /** MIDI channel 0-15 (default 9, the GM drum channel) */
  channel?: number;
}

/** Turn grid text into notes. Times are quarter-note beats from the start of the first bar. */
export function drumGrid(source: string, options: DrumGridOptions = {}): DrumPart {
  const { noteMap = GM_NOTE_MAP, bpm, seed = 1, channel = 9 } = options;
  const blocks = parseGrid(source, 'drum-grid')
    // Spaces only group the steps of a drum lane
    .map((b) => ({ ...b, lanes: b.lanes.map((l) => ({ ...l, bars: l.bars.map((bar) => bar.replace(/\s+/g, '')) })) }));
  const next = random(seed);
  const between = ([lo, hi]: [number, number]) => lo + next() * (hi - lo);

  const missing = [...new Set(blocks.flatMap((b) => b.lanes.map((l) => l.lane)))].filter((l) => !(l in noteMap));
  if (missing.length) {
    throw new Error(`the note map has no ${missing.map((m) => `"${m}"`).join(', ')}; it has ${Object.keys(noteMap).join(', ')}`);
  }

  const hits: { lane: string; beat: number; velocity: number; length: number }[] = [];
  const sections: DrumPart['sections'] = [];
  let start = 0;
  let bars = 0;
  const barStarts: number[] = [];
  const end = blocks.reduce((sum, b) => sum + ((b.meter[0] * 4) / b.meter[1]) * b.lanes[0].bars.length * b.repeat, 0);

  for (const block of blocks) {
    const [num, den] = block.meter;
    const { barBeats, steps } = stepsPerBar(block);
    const barCount = block.lanes[0].bars.length;
    for (const l of block.lanes) {
      if (l.bars.length !== barCount) throw new Error(`line ${l.line}: "${l.lane}" has ${l.bars.length} bars, "${block.lanes[0].lane}" has ${barCount}`);
      for (const [i, bar] of l.bars.entries()) {
        if (bar.length !== steps) {
          throw new Error(`line ${l.line}: "${l.lane}" bar ${i + 1} has ${bar.length} steps; a ${num}/${den} bar in ${block.stepName} steps has ${steps}`);
        }
        const bad = bar.match(/[^.\-Xxogfr]/);
        if (bad) throw new Error(`line ${l.line}: "${bad[0]}" is not a symbol (. - X x o g f r)`);
      }
    }
    if (bars + barCount * block.repeat > MAX_BARS) throw new Error(`more than ${MAX_BARS} bars`);
    const timed = Object.keys(block.timing).length > 0;
    if (timed && !bpm) throw new Error('the grid states timing in milliseconds: pass bpm');

    for (let pass = 0; pass < block.repeat; pass++) {
      for (let bar = 0; bar < barCount; bar++) {
        barStarts.push(start);
        for (const l of block.lanes) {
          const vel = { ...VELOCITY, ...block.velocity, ...block.laneVelocity[l.lane] };
          const timing = block.timing[l.lane] ?? block.timing['*'];
          for (const [s, symbol] of [...l.bars[bar]].entries()) {
            if (symbol === '.' || symbol === '-') continue;
            const offset = timing ? (between(timing) * bpm!) / 60000 : 0;
            // A flam reaches back from its beat and a double reaches forward. Timing moves the whole stroke, only as
            // far as all of it stays inside the part, so its hits keep their order
            const lead = symbol === 'f' ? FLAM_BEATS : 0;
            const tail = symbol === 'r' ? block.step / 2 : 0;
            const beat = Math.min(Math.max(start + s * block.step + offset, lead), end - END_MARGIN_BEATS - tail);
            const add = (at: number, key: string, length: number) =>
              hits.push({ lane: l.lane, beat: at, velocity: Math.round(between(vel[key])), length });
            const length = Math.min(block.step * 0.9, 0.2);
            if (symbol === 'f') {
              add(beat - FLAM_BEATS, 'g', FLAM_BEATS * 0.9);
              add(beat, 'x', length);
            } else if (symbol === 'r') {
              add(beat, 'x', length / 2);
              add(beat + block.step / 2, 'x', length / 2);
            } else add(beat, symbol, length);
          }
        }
        start += barBeats;
        bars++;
      }
    }
    sections.push({ meter: `${num}/${den}`, step: block.stepName, bars: barCount * block.repeat });
  }

  hits.sort((a, b) => a.beat - b.beat);
  const lanes: Record<string, number> = {};
  const last: Record<string, { beat: number; index: number }> = {};
  const notes: SmfNote[] = hits.map((h) => {
    lanes[h.lane] = (lanes[h.lane] ?? 0) + 1;
    const mapped = noteMap[h.lane];
    const pitches = Array.isArray(mapped) ? mapped : [mapped];
    const prev = last[h.lane];
    const index = prev && h.beat - prev.beat <= ALTERNATE_WITHIN_BEATS + EPS ? (prev.index + 1) % pitches.length : 0;
    last[h.lane] = { beat: h.beat, index };
    return { start: h.beat, length: h.length, channel, pitch: pitches[index], velocity: h.velocity };
  });
  // Two lanes on one pitch hitting the same step make one note, the louder. Other notes of one pitch must not
  // overlap: the earlier one's note-off would cut the later one
  const open = new Map<number, SmfNote>();
  const kept: SmfNote[] = [];
  for (const note of notes) {
    const prev = open.get(note.pitch);
    if (prev && note.start - prev.start < SAME_HIT_BEATS) {
      prev.velocity = Math.max(prev.velocity, note.velocity);
      continue;
    }
    if (prev && prev.start + prev.length > note.start) prev.length = note.start - prev.start;
    open.set(note.pitch, note);
    kept.push(note);
  }
  // No note rings past the last bar line, or the item runs longer than its bars
  for (const note of kept) note.length = Math.min(note.length, start - note.start);

  return { notes: kept, hits: hits.map((h) => ({ beat: h.beat, key: h.lane, velocity: h.velocity })), barStarts, bars, lengthBeats: start, lanes, sections };
}
