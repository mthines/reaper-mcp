/**
 * The characteristics every instrument shares (knowledge/reference/influences.md, "Shared core"),
 * measured from notes. An instrument's own measures (drum-stats.ts) build on this.
 */

export interface PlayedNote {
  /** Quarter-note beats from the start of the part */
  beat: number;
  velocity: number;
  /** What is played: a drum lane, or a pitch */
  key: string;
}

export interface Span {
  /** Beat of each bar line, the first one 0 */
  barStarts: number[];
  end: number;
  /** For timing offsets in milliseconds; without it they read 0 */
  bpm?: number;
}

/** A note with its written position: the nearest 32nd or 16th triplet */
export type Placed<N extends PlayedNote = PlayedNote> = N & { at: number };

/** Periods, in twelfths of a beat, that do not line up with the beat or the bar: 3, 5, 6, 7, 9, 10, 11, 12 16ths and the longer triplets */
const CROSS_PERIODS = [8, 9, 15, 16, 18, 20, 21, 27, 30, 33, 36];
export const EPS = 1e-6;

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
export const share = <T>(xs: T[], test: (x: T) => boolean) => (xs.length ? xs.filter(test).length / xs.length : 0);
export const median = (xs: number[]) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : 0);
export const whole = (x: number) => Math.abs(x - Math.round(x)) < 0.01;
export const rounded = (stats: Record<string, number>) =>
  Object.fromEntries(Object.entries(stats).map(([id, value]) => [id, Math.round(value * 1000) / 1000]));

export function place<N extends PlayedNote>(notes: N[]): Placed<N>[] {
  return notes.map((n) => {
    const a = Math.round(n.beat * 8) / 8;
    const b = Math.round(n.beat * 6) / 6;
    return { ...n, at: Math.abs(a - n.beat) <= Math.abs(b - n.beat) ? a : b };
  }).sort((x, y) => x.beat - y.beat);
}

/** Split sorted items wherever the gap is larger than `gap` */
export function runs<T>(items: T[], position: (item: T) => number, gap: number): T[][] {
  const out: T[][] = [];
  for (const item of items) {
    const last = out[out.length - 1];
    if (last && position(item) - position(last[last.length - 1]) <= gap + EPS) last.push(item);
    else out.push([item]);
  }
  return out;
}

export const positions = (notes: Placed[]) => [...new Set(notes.map((n) => n.at))].sort((a, b) => a - b);

export const barOf = (at: number, barStarts: number[]) => Math.max(0, barStarts.filter((s) => s <= at + EPS).length - 1);

/** The notes of each bar, gathered in one pass: looking them up bar by bar grows with the square of the bar count */
export function byBar<N extends Placed>(notes: N[], barStarts: number[]): N[][] {
  const bars: N[][] = barStarts.map(() => []);
  for (const n of notes) bars[barOf(n.at, barStarts)]?.push(n);
  return bars;
}

export const offsetMs = (notes: Placed[], bpm = 0) => (bpm ? mean(notes.map((n) => ((n.beat - n.at) * 60000) / bpm)) : 0);

interface Figure { from: number; to: number; period: number }

/** Figures that repeat three times or more on a period that crosses the beat or bar line, in one voice */
function crossRhythms(voice: Placed[], end: number): Figure[] {
  const units = new Set(voice.map((n) => Math.round(n.at * 12)));
  const sorted = [...units].sort((x, y) => x - y);
  const total = Math.round(end * 12);
  const repeats = (from: number, to: number, period: number) => {
    for (let t = from; t + period <= to; t++) if (units.has(t) !== units.has(t + period)) return false;
    return true;
  };
  const figures: Figure[] = [];
  for (const period of CROSS_PERIODS) {
    let a = -1;
    // Stretches start ever later, so the first onset of one is found by walking on, not by scanning them all
    let first = 0;
    for (let t = 0; t <= total - period; t++) {
      const match = t < total - period && units.has(t) === units.has(t + period);
      if (match && a < 0) a = t;
      if (match || a < 0) continue;
      while (sorted[first] < a) first++;
      let past = first;
      while (sorted[past] <= t - 1 + period) past++;
      const inside = sorted.slice(first, past);
      for (const group of runs(inside, (u) => u, period)) {
        const [from, to] = [group[0], group[group.length - 1]];
        if (group.length < 4 || to - from < 3 * period) continue;
        // A shorter period explains it: straight 8ths also repeat every dotted quarter
        if (Array.from({ length: period - 1 }, (_, i) => i + 1).some((r) => repeats(from, to, r))) continue;
        figures.push({ from: from / 12, to: (to + period) / 12, period: period / 12 });
      }
      a = -1;
    }
  }
  return figures;
}

/**
 * @param notes   the whole part, placed
 * @param voices  the parts of it a cross-rhythm can be carried by, each looked at on its own
 */
export function coreStats(notes: Placed[], voices: Placed[][], { barStarts, end, bpm }: Span): Record<string, number> {
  const bars = barStarts.length;
  const barEnd = (i: number) => barStarts[i + 1] ?? end;
  const figures = voices.flatMap((voice) => crossRhythms(voice, end));
  const longest = figures.reduce<Figure | null>((best, f) => (!best || f.to - f.from > best.to - best.from ? f : best), null);
  const shapes = byBar(notes, barStarts).map((bar, i) => bar
    .map((n) => `${n.key}@${Math.round((n.at - barStarts[i]) * 12)}`).sort().join());
  const velocity = mean(notes.map((n) => n.velocity));
  const firstHalf = notes.filter((n) => n.at < end / 2 - EPS).length;
  return {
    'rhythm.offbeat': share(notes, (n) => !whole(n.at * 2)),
    'rhythm.triplets': share(notes, (n) => whole(n.at * 6) && !whole(n.at * 2)),
    'rhythm.variation': new Set(shapes).size / bars,
    'rhythm.cross_bars': share(barStarts.map((s, i) => [s, barEnd(i)]), ([s, e]) => figures.some((f) => f.from < e - EPS && f.to > s + EPS)),
    'rhythm.cross_grouping': longest ? longest.period * 4 : 0,
    'rhythm.cross_beats': mean(figures.map((f) => f.to - f.from)),
    'density.per_bar': notes.length / bars,
    'space.rests': 1 - new Set(notes.map((n) => Math.floor(n.at * 4 + EPS))).size / Math.round(end * 4),
    'dynamics.velocity_sd': Math.sqrt(mean(notes.map((n) => (n.velocity - velocity) ** 2))),
    'timing.ms': offsetMs(notes, bpm),
    'sections.lift': firstHalf ? (notes.length - firstHalf) / firstHalf : 0,
  };
}
