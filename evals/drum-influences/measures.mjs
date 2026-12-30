// What the two profiles say a part should do, as numbers over the notes read back from REAPER.
// Each comes from a trait in fixtures/records and was fixed before any part was generated.

import { barsOf, notesOf } from '../lib/midi.mjs';
import { mean, sd } from '../lib/stats.mjs';

export const BEATS_PER_BAR = 4;
export const BARS = 8;
/** Snare hits this soft are ghost notes (the grid's ghost range is 22-40) */
const GHOST_MAX = 45;

export const KIT = {
  kick: [35, 36], snare: [37, 38, 39, 40], hat: [42, 44, 46], tom: [41, 43, 45, 47, 48, 50],
  stack: [52, 55], crash: [49, 57], ride: [51, 53],
};
const is = (lane) => (n) => KIT[lane].includes(n.pitch);
/** On the "e" or "a" of a beat: the 16ths between the eighths */
const offSixteenth = (n) => Math.round(n.beat * 4) % 2 !== 0;
const share = (xs, test) => (xs.length ? xs.filter(test).length / xs.length : 0);
const bars = (output) => barsOf(notesOf(output), BEATS_PER_BAR, BARS);
const loudSnareAt = (bar, pos) => bar.some((n) => is('snare')(n) && n.velocity > GHOST_MAX && Math.abs(n.pos - pos) < 0.15);

export const measures = [
  {
    id: 'ghosts', label: 'Ghost notes per bar (snare, velocity ≤ 45)',
    of: (o) => mean(bars(o).map((b) => b.filter((n) => is('snare')(n) && n.velocity <= GHOST_MAX).length)),
  },
  {
    id: 'kick_syncopation', label: 'Share of kicks on the off 16ths',
    of: (o) => share(notesOf(o).filter(is('kick')), offSixteenth),
  },
  {
    id: 'halftime', label: 'Share of bars with a half-time backbeat (snare on 3, not 2 or 4)',
    of: (o) => share(bars(o), (b) => loudSnareAt(b, 2) && !loudSnareAt(b, 1) && !loudSnareAt(b, 3)),
  },
  {
    id: 'stacks', label: 'China and splash hits per bar (stacks)',
    of: (o) => notesOf(o).filter(is('stack')).length / BARS,
  },
  {
    id: 'velocity_sd', label: 'Velocity spread (sd over all hits)',
    of: (o) => sd(notesOf(o).map((n) => n.velocity)),
  },
  {
    id: 'fill_beats', label: 'Fill length (beats with a tom, or two or more loud snare hits)',
    of: (o) => bars(o).reduce((sum, bar) => sum + [0, 1, 2, 3].filter((beat) => {
      const inBeat = bar.filter((n) => Math.floor(n.pos + 0.06) === beat);
      return inBeat.some(is('tom')) || inBeat.filter((n) => is('snare')(n) && n.velocity > GHOST_MAX).length >= 2;
    }).length, 0),
  },
  {
    id: 'hat_sixteenths', label: 'Share of hi-hat hits on the off 16ths',
    of: (o) => share(notesOf(o).filter(is('hat')), offSixteenth),
  },
];

const NAMES = Object.fromEntries(Object.entries({
  kick: [35, 36], snare: [38], side_stick: [37], clap: [39], snare_rim: [40], hat_closed: [42], hat_pedal: [44],
  hat_open: [46], tom_floor: [41, 43], tom_low: [45], tom_mid: [47, 48], tom_high: [50], ride: [51], ride_bell: [53],
  crash: [49], crash_2: [57], china: [52], splash: [55],
}).flatMap(([name, pitches]) => pitches.map((p) => [p, name])));

/** A part as text for the judge: per bar, per drum, the beat (1-4) and velocity of each hit */
export function renderPart(output) {
  return bars(output).map((bar, i) => {
    const lanes = {};
    for (const n of bar) (lanes[NAMES[n.pitch] ?? `note ${n.pitch}`] ??= []).push(`${Math.round((n.pos + 1) * 100) / 100}:${n.velocity}`);
    return `Bar ${i + 1}\n${Object.entries(lanes).map(([lane, hits]) => `  ${lane}: ${hits.join(' ')}`).join('\n')}`;
  }).join('\n');
}
