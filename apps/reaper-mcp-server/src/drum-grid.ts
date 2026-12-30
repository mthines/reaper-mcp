/**
 * Drum grids: the compact text form drum patterns are written and stored in
 * (knowledge/reference/drum-grid.md), turned into MIDI notes for one kit's note map.
 */

import type { SmfNote } from './smf.js';

/** Step lengths a block may use, in quarter-note beats. `t` = triplet. */
const STEPS: Record<string, number> = {
  '1/4': 1, '1/8': 0.5, '1/16': 0.25, '1/32': 0.125,
  '1/4t': 2 / 3, '1/8t': 1 / 3, '1/16t': 1 / 6, '1/32t': 1 / 12,
};

/** Velocity range per symbol, when a grid names none */
const VELOCITY: Record<string, [number, number]> = { X: [112, 127], x: [90, 106], o: [62, 80], g: [22, 40] };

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
const MAX_BARS = 256;
const EPS = 1e-6;

interface Block {
  meter: [number, number];
  step: number;
  stepName: string;
  repeat: number;
  velocity: Record<string, [number, number]>;
  laneVelocity: Record<string, Record<string, [number, number]>>;
  timing: Record<string, [number, number]>;
  /** lane → bars, each a string of symbols without spaces */
  lanes: { lane: string; bars: string[]; line: number }[];
}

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

/** The fenced ```drum-grid blocks of a Markdown text, or the whole text when it has no fence. */
function blockTexts(source: string): { text: string; line: number }[] {
  const lines = source.split(/\r?\n/);
  const out: { text: string; line: number }[] = [];
  let open: { at: number; body: string[] } | null = null;
  for (const [i, l] of lines.entries()) {
    if (open) {
      if (/^\s*```\s*$/.test(l)) {
        out.push({ text: open.body.join('\n'), line: open.at });
        open = null;
      } else open.body.push(l);
    } else if (/^\s*```\s*drum-grid\s*$/.test(l)) open = { at: i + 2, body: [] };
  }
  if (open) throw new Error(`line ${open.at - 1}: the drum-grid fence is never closed`);
  return out.length ? out : [{ text: source, line: 1 }];
}

function range(text: string, where: string): [number, number] {
  const m = text.match(/^([+-]?\d+(?:\.\d+)?)(?:(?:\.\.|(?<=\d)-)([+-]?\d+(?:\.\d+)?))?$/);
  if (!m) throw new Error(`${where}: "${text}" is not a number or a range such as 20-35 or -4..+8`);
  const a = Number(m[1]);
  const b = m[2] === undefined ? a : Number(m[2]);
  return a <= b ? [a, b] : [b, a];
}

function velocities(text: string, where: string): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = {};
  for (const part of text.trim().split(/[\s,]+/)) {
    const [symbol, value] = part.split('=');
    if (!VELOCITY[symbol] || value === undefined) throw new Error(`${where}: "${part}" must be X=, x=, o= or g= with a range`);
    const [lo, hi] = range(value, where);
    if (lo < 1 || hi > 127) throw new Error(`${where}: velocity ${value} is outside 1-127`);
    out[symbol] = [lo, hi];
  }
  return out;
}

function parseBlock(text: string, firstLine: number): Block {
  const block: Partial<Block> & Pick<Block, 'repeat' | 'velocity' | 'laneVelocity' | 'timing' | 'lanes'> =
    { repeat: 1, velocity: {}, laneVelocity: {}, timing: {}, lanes: [] };
  for (const [i, raw] of text.split('\n').entries()) {
    const line = raw.replace(/\s+#.*$/, '').trim();
    const where = `line ${firstLine + i}`;
    if (!line || line.startsWith('#')) continue;
    const lane = line.match(/^([a-z][a-z0-9_]*)\s*\|(.*)$/);
    if (lane) {
      const bars = lane[2].split('|').map((b) => b.replace(/\s+/g, ''));
      if (bars[bars.length - 1] === '') bars.pop();
      if (!bars.length) throw new Error(`${where}: lane "${lane[1]}" has no bars`);
      if (block.lanes.some((l) => l.lane === lane[1])) throw new Error(`${where}: lane "${lane[1]}" appears twice`);
      block.lanes.push({ lane: lane[1], bars, line: firstLine + i });
      continue;
    }
    const field = line.match(/^([a-z]+)(?:\.([a-z][a-z0-9_]*))?\s*:\s*(.+)$/);
    if (!field) throw new Error(`${where}: "${line}" is neither a setting (meter:, step:, ...) nor a lane (kick | x... |)`);
    const [, key, sub, value] = field;
    if (key === 'name') continue;
    if (key === 'meter') {
      const m = value.match(/^(\d{1,2})\/(2|4|8|16)$/);
      if (!m || Number(m[1]) < 1) throw new Error(`${where}: meter "${value}" must look like 4/4 or 7/8`);
      block.meter = [Number(m[1]), Number(m[2])];
    } else if (key === 'step') {
      if (!STEPS[value]) throw new Error(`${where}: step "${value}" must be one of ${Object.keys(STEPS).join(', ')}`);
      block.step = STEPS[value];
      block.stepName = value;
    } else if (key === 'repeat') {
      const n = Number(value);
      if (!Number.isInteger(n) || n < 1 || n > 64) throw new Error(`${where}: repeat must be a whole number from 1 to 64`);
      block.repeat = n;
    } else if (key === 'velocity') {
      if (sub) block.laneVelocity[sub] = velocities(value, where);
      else Object.assign(block.velocity, velocities(value, where));
    } else if (key === 'timing') {
      const ms = range(value.replace(/\s*ms$/, ''), where);
      if (Math.abs(ms[0]) > 100 || Math.abs(ms[1]) > 100) throw new Error(`${where}: timing is in milliseconds, at most 100 either way`);
      block.timing[sub ?? '*'] = ms;
    } else throw new Error(`${where}: unknown setting "${key}"`);
  }
  if (!block.meter) throw new Error(`line ${firstLine}: the block states no meter: (for example meter: 4/4)`);
  if (!block.step) throw new Error(`line ${firstLine}: the block states no step: (for example step: 1/16)`);
  if (!block.lanes.length) throw new Error(`line ${firstLine}: the block has no lanes`);
  for (const [key, set] of [['velocity', block.laneVelocity], ['timing', block.timing]] as const) {
    const unknown = Object.keys(set).find((sub) => sub !== '*' && !block.lanes.some((l) => l.lane === sub));
    if (unknown) throw new Error(`line ${firstLine}: ${key}.${unknown} names no lane in this block`);
  }
  return block as Block;
}

/** Deterministic 0..1 generator, so the same seed writes the same part */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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
  const blocks = blockTexts(source).map((b) => parseBlock(b.text, b.line));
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
    const barBeats = (num * 4) / den;
    const stepsPerBar = barBeats / block.step;
    if (Math.abs(stepsPerBar - Math.round(stepsPerBar)) > EPS) {
      throw new Error(`a ${num}/${den} bar is not a whole number of ${block.stepName} steps`);
    }
    const steps = Math.round(stepsPerBar);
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
