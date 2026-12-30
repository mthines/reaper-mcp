// The drum checklist as numbers over the notes read back from REAPER. The measuring itself is the server's
// drum-stats.ts, which drum_grid_to_midi also uses; this maps General MIDI pitches to drum names.

import { readFileSync } from 'node:fs';
import { barsOf, notesOf } from '../lib/midi.mjs';

export const BEATS_PER_BAR = 4;
export const BARS = 16;
export const TEMPO = 90;

const NAMES = Object.fromEntries(Object.entries({
  kick: [35, 36], snare: [38], side_stick: [37], clap: [39], snare_rim: [40], hat_closed: [42], hat_pedal: [44],
  hat_open: [46], tom_floor: [41, 43], tom_low: [45], tom_mid: [47, 48], tom_high: [50], ride: [51], ride_bell: [53],
  crash: [49], crash_2: [57], china: [52], splash: [55],
}).flatMap(([name, pitches]) => pitches.map((p) => [p, name])));

/** The part's notes by drum name; anything past the 16 bars asked for is left out */
const hitsOf = (output) => notesOf(output).filter((n) => n.beat < BARS * BEATS_PER_BAR - 0.06)
  .map((n) => ({ beat: n.beat, key: NAMES[n.pitch] ?? `note_${n.pitch}`, velocity: n.velocity }));

/** Every id of the shared and drum checklists that can be measured, with what it describes */
function checklist() {
  return ['influences.md', 'influences-drums.md'].flatMap((file) =>
    [...readFileSync(new URL(`../../knowledge/reference/${file}`, import.meta.url), 'utf-8')
      .replace(/^```[\s\S]*?^```/gm, '')
      .matchAll(/^\| `([a-z]+\.[a-z0-9_]+)` \| ([^|]+?) \| ([^|]+?) \|$/gm)]
      .filter(([, , , unit]) => unit !== 'not measurable').map(([, id, what, unit]) => ({ id, what, unit })));
}

export function drumMeasures(drumStats) {
  const cache = new WeakMap();
  const statsOf = (output) => {
    if (!cache.has(output)) {
      cache.set(output, drumStats(hitsOf(output), {
        barStarts: Array.from({ length: BARS }, (_, i) => i * BEATS_PER_BAR), end: BARS * BEATS_PER_BAR, bpm: TEMPO,
      }));
    }
    return cache.get(output);
  };
  return checklist().map(({ id, unit }) => ({ id, label: `\`${id}\` (${unit})`, of: (o) => statsOf(o)[id] }));
}

/** Whether some instant asks for more than two hands (grace notes of flams aside) */
export function needsThreeHands(output) {
  const at = new Map();
  for (const h of hitsOf(output)) {
    if (h.key === 'kick' || h.key === 'hat_pedal' || h.velocity <= 45) continue;
    const slot = Math.round(h.beat * 24);
    at.set(slot, (at.get(slot) ?? new Set()).add(h.key));
  }
  return [...at.values()].some((hands) => hands.size > 2);
}

/** A part as text for the judge: per bar, per drum, the beat (1-4) and velocity of each hit */
export function renderPart(output) {
  return barsOf(notesOf(output), BEATS_PER_BAR, BARS).map((bar, i) => {
    const lanes = {};
    for (const n of bar) (lanes[NAMES[n.pitch] ?? `note ${n.pitch}`] ??= []).push(`${Math.round((n.pos + 1) * 100) / 100}:${n.velocity}`);
    return `Bar ${i + 1}\n${Object.entries(lanes).map(([lane, hits]) => `  ${lane}: ${hits.join(' ')}`).join('\n')}`;
  }).join('\n');
}
