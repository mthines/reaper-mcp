/**
 * Note grids: the text form pitched patterns are written and stored in (knowledge/reference/note-grid.md).
 * A step is a degree of the chord under it, not a note name, so a stored riff moves to any progression.
 * One lane: a step plays one note, or several joined by `+` that one hand can finger on the strings.
 */

import type { SmfNote } from './smf.js';
import { MAX_BARS, VELOCITY, parseGrid, random, stepsPerBar } from './grid.js';

export const ARTICULATIONS = ['mute', 'slide', 'hammer', 'slap', 'pop', 'tap', 'harmonic'] as const;
/** Open strings and the highest note written. Bass: E1 A1 D2 G2, up to G4. Guitar: E2 A2 D3 G3 B3 E4, up to E6 */
export const INSTRUMENTS = {
  bass: { strings: [28, 33, 38, 43], high: 67 },
  guitar: { strings: [40, 45, 50, 55, 59, 64], high: 88 },
};
export type Instrument = keyof typeof INSTRUMENTS;
/** Frets a hand spans in one shape, open strings aside */
const HAND_FRETS = 4;
const MAX_FRET = 24;

const PITCH_CLASS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const SCALES: [RegExp, number[]][] = [
  [/^(m7b5|dim7?|ø7?)$/, [0, 1, 3, 5, 6, 8, 10]],
  [/^(m|min|m6|m7|m9|m11|madd9|5)$/, [0, 2, 3, 5, 7, 8, 10]],
  [/^(7|9|11|13|7sus4)$/, [0, 2, 4, 5, 7, 9, 10]],
  [/^(|maj|maj7|maj9|6|add9|sus2|sus4|aug|\+)$/, MAJOR],
];
const DEGREE = /^([b#]?)([1-7])('*|,*)$/;
const STEP = /^([^:Xog]+?)([Xxog]?)(?::([a-z]+))?$/;
/** A keyswitch ends before the note it changes */
const KEYSWITCH_BEATS = 0.02;

export interface Chord {
  name: string;
  root: number;
  /** Pitch class the degree 1 plays: the bass note of a slash chord, else the root */
  bass: number;
  scale: number[];
}

export function parseChord(name: string): Chord {
  const m = name.match(/^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/);
  const scale = m && SCALES.find(([quality]) => quality.test(m[3]))?.[1];
  if (!m || !scale) throw new Error(`"${name}" is not a chord such as Em, C, G7, F#m7b5 or D/F#`);
  const pc = (letter: string, accidental: string) =>
    (PITCH_CLASS[letter] + (accidental === '#' ? 1 : accidental === 'b' ? 11 : 0)) % 12;
  const root = pc(m[1], m[2]);
  return { name, root, bass: m[4] ? pc(m[4], m[5]) : root, scale };
}

export interface NoteHit {
  beat: number;
  length: number;
  pitch: number;
  velocity: number;
  /** Pitch class of the chord root under the note */
  root: number;
  articulation?: string;
}

export interface NotePart {
  /** Notes and keyswitches, what goes into the file */
  notes: SmfNote[];
  /** The played notes without keyswitches: what bass-stats.ts measures */
  hits: NoteHit[];
  barStarts: number[];
  bars: number;
  lengthBeats: number;
  /** The chord of each bar */
  chords: string[];
  warnings: string[];
}

/** Whether one hand can hold these notes: each on its own string, the fretted ones within reach of each other */
export function fingerable(pitches: number[], strings: number[]): boolean {
  const place = (i: number, used: Set<number>, frets: number[]): boolean => {
    if (i === pitches.length) return true;
    return strings.some((open, string) => {
      const fret = pitches[i] - open;
      if (used.has(string) || fret < 0 || fret > MAX_FRET) return false;
      const fretted = fret ? [...frets, fret] : frets;
      if (fretted.length && Math.max(...fretted) - Math.min(...fretted) > HAND_FRETS) return false;
      return place(i + 1, new Set([...used, string]), fretted);
    });
  };
  return place(0, new Set(), []);
}

export interface NoteGridOptions {
  /** One chord per bar, repeated as often as the part needs. A block's own chords: setting is used when absent */
  chords?: string[];
  instrument?: Instrument;
  /** Open-string notes, lowest first, for another tuning or string count */
  strings?: number[];
  /** Lowest note: tunes every string by the same amount */
  low?: number;
  high?: number;
  /** Articulation name → the MIDI note that switches the instrument to it */
  keyswitches?: Record<string, number>;
  bpm?: number;
  seed?: number;
  channel?: number;
}

export function noteGrid(source: string, options: NoteGridOptions = {}): NotePart {
  const { instrument = 'bass', keyswitches = {}, bpm, seed = 1, channel = 0 } = options;
  const standard = options.strings?.length ? [...options.strings].sort((a, b) => a - b) : INSTRUMENTS[instrument].strings;
  const strings = options.low === undefined ? standard : standard.map((s) => s - standard[0] + options.low!);
  const low = strings[0];
  const { high = INSTRUMENTS[instrument].high } = options;
  if (high - low < 12) throw new Error('the range must span at least an octave');
  const inRange = Object.entries(keyswitches).find(([, note]) => note >= low && note <= high);
  if (inRange) throw new Error(`keyswitch "${inRange[0]}" (${inRange[1]}) is inside the playing range ${low}-${high}`);
  const blocks = parseGrid(source, 'note-grid', (block, key, value) => {
    if (key !== 'chords') return false;
    block.extra.chords = value.split(/[\s|]+/).filter(Boolean);
    return true;
  });
  const next = random(seed);
  const between = ([lo, hi]: [number, number]) => lo + next() * (hi - lo);

  const hits: NoteHit[] = [];
  /** The hits of each step, what a hand plays at once */
  const events: NoteHit[][] = [];
  const barStarts: number[] = [];
  const chords: string[] = [];
  /** The notes a `-` lengthens */
  let held: NoteHit[] = [];
  let start = 0;
  let moved = 0;

  for (const block of blocks) {
    const { barBeats, steps } = stepsPerBar(block);
    if (block.lanes.length !== 1) throw new Error(`line ${block.lanes[1].line}: a note grid has one lane (one voice)`);
    const [lane] = block.lanes;
    const progression = (options.chords?.length ? options.chords : block.extra.chords ?? []).map(parseChord);
    if (!progression.length) throw new Error('no chords: pass them, one per bar, or write chords: Em C G D in the grid');
    const tokens = lane.bars.map((bar, i) => {
      const found = bar.split(/\s+/).filter(Boolean);
      if (found.length !== steps) {
        throw new Error(`line ${lane.line}: bar ${i + 1} has ${found.length} steps; a ${block.meter.join('/')} bar in ${block.stepName} steps has ${steps}, separated by spaces`);
      }
      return found;
    });
    if (barStarts.length + tokens.length * block.repeat > MAX_BARS) throw new Error(`more than ${MAX_BARS} bars`);
    if (Object.keys(block.timing).length && !bpm) throw new Error('the grid states timing in milliseconds: pass bpm');
    const vel = { ...VELOCITY, ...block.velocity, ...block.laneVelocity[lane.lane] };
    const timing = block.timing[lane.lane] ?? block.timing['*'];

    // The block's own chords start over with the block, the caller's run through the whole part
    const from = options.chords?.length ? 0 : barStarts.length;
    for (let pass = 0; pass < block.repeat; pass++) {
      for (const bar of tokens) {
        const chord = progression[(barStarts.length - from) % progression.length];
        barStarts.push(start);
        chords.push(chord.name);
        for (const [s, token] of bar.entries()) {
          if (token === '.') {
            held = [];
            continue;
          }
          if (token === '-') {
            if (!held.length) throw new Error(`line ${lane.line}: "-" holds no note (bar ${barStarts.length}, step ${s + 1})`);
            for (const h of held) if (h.articulation !== 'mute') h.length += block.step;
            continue;
          }
          const offset = timing ? (between(timing) * bpm!) / 60000 : 0;
          const beat = Math.max(0, start + s * block.step + offset);
          const rootPitch = (pc: number) => low + ((pc - low) % 12 + 12) % 12;
          let event: NoteHit[];
          if (token === 'x') {
            const last = events.at(-1);
            const pitches = last ? last.map((h) => h.pitch) : [rootPitch(chord.bass)];
            event = pitches.map((pitch) => ({
              beat, length: Math.min(block.step / 2, 0.12), pitch, velocity: Math.round(between(vel.g)), root: chord.root, articulation: 'mute',
            }));
          } else {
            const m = token.match(STEP);
            const degrees = m?.[1].split('+').map((d) => d.match(DEGREE));
            if (!m || !degrees || degrees.some((d) => !d)) {
              throw new Error(`line ${lane.line}: "${token}" is not . - x or degrees such as 1, b7, 1+5+1', or 3'X:slide`);
            }
            const [, , symbol, articulation] = m;
            if (articulation && !(ARTICULATIONS as readonly string[]).includes(articulation)) {
              throw new Error(`line ${lane.line}: ":${articulation}" is not one of ${ARTICULATIONS.join(', ')}`);
            }
            const velocity = Math.round(between(vel[symbol || 'x']));
            const length = articulation === 'mute' ? block.step / 2 : block.step;
            event = degrees.map((d) => {
              const [, accidental, degree, octaves] = d!;
              const i = Number(degree) - 1;
              // A bare degree follows the chord; with b or # it is fixed, counted from the major scale
              const interval = accidental ? MAJOR[i] + (accidental === '#' ? 1 : -1) : chord.scale[i];
              const tonic = degree === '1' && !accidental ? chord.bass : chord.root;
              let pitch = rootPitch(tonic) + interval + 12 * (octaves.startsWith(',') ? -octaves.length : octaves.length);
              if (pitch < low || pitch > high) moved++;
              while (pitch < low) pitch += 12;
              while (pitch > high) pitch -= 12;
              return { beat, length, pitch, velocity, root: chord.root, ...(articulation && { articulation }) };
            });
            if (event.length > 1 && !fingerable(event.map((h) => h.pitch), strings)) {
              throw new Error(`line ${lane.line}: no hand can hold "${token}" on the strings ${strings.join(' ')} (bar ${barStarts.length}, chord ${chord.name})`);
            }
          }
          hits.push(...event);
          events.push(event);
          held = token === 'x' ? [] : event;
        }
        start += barBeats;
      }
    }
  }
  if (!hits.length) throw new Error('the grid has no notes');

  // A late note stays inside the part
  for (const hit of hits) hit.beat = Math.min(hit.beat, start - 0.05);
  events.sort((a, b) => a[0].beat - b[0].beat);
  // A step's notes stop where the next step starts, except before a hammer-on or slide, which leaves legato
  for (const [i, event] of events.entries()) {
    const after = events[i + 1]?.[0];
    for (const hit of event) {
      hit.length = Math.min(hit.length - Math.min(0.02, hit.length / 10), start - hit.beat);
      if (!after) continue;
      const legato = (after.articulation === 'hammer' || after.articulation === 'slide') && event.length === 1 &&
        after.pitch !== hit.pitch && after.beat - (hit.beat + hit.length) < 0.05;
      hit.length = legato ? after.beat - hit.beat + 0.01 : Math.min(hit.length, after.beat - hit.beat);
    }
  }
  hits.sort((a, b) => a.beat - b.beat || a.pitch - b.pitch);

  const unmapped = [...new Set(hits.flatMap((h) => (h.articulation && !(h.articulation in keyswitches) ? [h.articulation] : [])))];
  // Keyswitches often latch: `normal`, when given, switches back before the first plain note
  let switched = false;
  const notes: SmfNote[] = events.flatMap((event) => {
    const [{ beat, articulation }] = event;
    let ks = articulation === undefined ? undefined : keyswitches[articulation];
    if (articulation === undefined && switched) ks = keyswitches.normal;
    switched = articulation !== undefined && keyswitches[articulation] !== undefined;
    return [
      ...(ks === undefined ? [] : [{ start: Math.max(0, beat - KEYSWITCH_BEATS), length: KEYSWITCH_BEATS, channel, pitch: ks, velocity: 100 }]),
      ...event.map((h) => ({ start: h.beat, length: h.length, channel, pitch: h.pitch, velocity: h.velocity })),
    ];
  });

  const warnings = [
    ...(moved ? [`${moved} notes fell outside ${low}-${high} and were moved by octaves`] : []),
    ...(unmapped.length ? [`no keyswitch for ${unmapped.join(', ')}: only the note length or legato shows it`] : []),
  ];
  return { notes, hits, barStarts, bars: barStarts.length, lengthBeats: start, chords, warnings };
}
