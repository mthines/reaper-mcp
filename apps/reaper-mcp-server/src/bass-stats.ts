/**
 * A bass part's playing characteristics as numbers: the shared core (note-stats.ts) plus the bass
 * checklist in knowledge/reference/influences-bass.md. note_grid_to_midi returns them for the grid it
 * converts; the evals use the same code on notes read back from REAPER.
 */

import { EPS, barOf, coreStats, place, rounded, runs, share, type PlayedNote, type Span } from './note-stats.js';

export interface BassNote {
  beat: number;
  length: number;
  pitch: number;
  velocity: number;
  /** Pitch class of the chord root under the note */
  root: number;
  articulation?: string;
}

/** A note this soft is a ghost note (the grid's ghost range is 22-40) */
const GHOST_MAX = 45;
/** The open E of a four-string bass */
const LOW_E = 28;
/** Shorter than this is shorter than an 8th as played */
const SHORT_BEATS = 0.45;
/** How far from a kick or guitar hit a note still lands on it */
const TOGETHER_BEATS = 0.07;

/** A fill: four or more notes in 16ths or faster over three or more pitches, in a place no other bar plays it */
function findFills(notes: (BassNote & { at: number })[], barStarts: number[]) {
  const shape = (group: typeof notes) => {
    const start = barStarts[barOf(group[0].at, barStarts)];
    return group.map((n) => `${n.pitch}@${Math.round((n.at - start) * 12)}`).join();
  };
  // Cut at bar lines: the downbeat a fill lands on is not part of it
  const bars = barStarts.map((_, i) => notes.filter((n) => barOf(n.at, barStarts) === i));
  const moving = bars.flatMap((bar) => runs(bar, (n) => n.at, 0.34))
    .filter((r) => r.length >= 4 && new Set(r.map((n) => n.pitch)).size >= 3);
  const shapes = moving.map(shape);
  return moving.filter((_, i) => shapes.indexOf(shapes[i]) === shapes.lastIndexOf(shapes[i]))
    .map((r) => ({ length: r.at(-1)!.at - r[0].at + (r.at(-1)!.at - r[0].at) / (r.length - 1) }));
}

/** Beats of the other parts the bass plays against; a part not given leaves its measure out */
export interface Against {
  kick?: number[];
  guitar?: number[];
}

export function bassStats(input: BassNote[], span: Span, { kick, guitar }: Against = {}): Record<string, number> {
  const bars = span.barStarts.length;
  const all = place(input.map((n): BassNote & PlayedNote => ({ ...n, key: String(n.pitch) })));
  const played = all.filter((n) => n.velocity > GHOST_MAX);
  const fills = findFills(played, span.barStarts);
  const jumps = played.filter((n, i) => i > 0 && Math.abs(n.pitch - played[i - 1].pitch) >= 12 - EPS).length;

  const onHits = (hits: number[]) => share(played, (n) => hits.some((h) => Math.abs(h - n.beat) <= TOGETHER_BEATS));

  return rounded({
    ...coreStats(all, [all, played.filter((n) => n.velocity >= 108)], span),
    ...(kick && { 'lock.kick': onHits(kick) }),
    ...(guitar && { 'lock.guitar': onHits(guitar) }),
    'register.low': share(played, (n) => n.pitch < LOW_E),
    'register.octaves': (jumps * 8) / bars,
    'length.short': share(played, (n) => n.length < SHORT_BEATS),
    'slides.per_8_bars': (all.filter((n) => n.articulation === 'slide').length * 8) / bars,
    'fills.per_8_bars': (fills.length * 8) / bars,
    'fills.length': fills.length ? fills.reduce((sum, f) => sum + f.length, 0) / fills.length : 0,
    'notes.root': share(played, (n) => n.pitch % 12 === n.root),
    'technique.ghosts': (all.length - played.length) / bars,
  });
}
