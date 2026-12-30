// The bass checklist as numbers over the notes read back from REAPER. The measuring itself is the server's
// bass-stats.ts, which note_grid_to_midi also uses; this gives it each note's chord and the drums' kick.

import { readFileSync } from 'node:fs';
import { barsOf, notesOf } from '../lib/midi.mjs';

export const BEATS_PER_BAR = 4;
export const BARS = 16;
export const TEMPO = 90;
/** A five-string: B0 to G4 */
export const RANGE = { low: 23, high: 67 };

export const VERSE = ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'C', 'D'];
export const CHORUS = ['C', 'D', 'Em', 'G', 'C', 'D', 'Em', 'Em'];
export const CHORDS = [...VERSE, ...CHORUS];

/** The drum part the bass plays against: a syncopated verse and a straighter chorus, so the kick is worth locking to */
export const DRUMS = [
  '```drum-grid\nmeter: 4/4\nstep: 1/16\nrepeat: 4',
  'crash      | x... .... .... .... | .... .... .... .... |',
  'hat_closed | ..x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. |',
  'snare      | .... .... x... .... | .... .... x... .... |',
  'kick       | x..x ..x. .... .x.. | x..x ..x. ..x. ...x |',
  '```',
  '```drum-grid\nmeter: 4/4\nstep: 1/16\nrepeat: 4',
  'ride       | x.x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. |',
  'snare      | .... x... .... x... | .... x... .... x... |',
  'kick       | x... ..x. x.x. .... | x... ..x. x... ..xx |',
  '```',
].join('\n');

/** The part's notes with the chord under each; anything past the 16 bars asked for is left out */
export const hitsOf = (output, roots) => notesOf(output).filter((n) => n.beat < BARS * BEATS_PER_BAR - 0.06)
  .map((n) => ({
    beat: n.beat, length: n.duration, pitch: n.pitch, velocity: n.velocity,
    root: roots[Math.min(BARS - 1, Math.max(0, Math.floor((n.beat + 0.06) / BEATS_PER_BAR)))],
  }));

/** Every id of the shared and bass checklists that notes read back can show: slides need a plugin's keyswitch */
function checklist() {
  return ['influences.md', 'influences-bass.md'].flatMap((file) =>
    [...readFileSync(new URL(`../../knowledge/reference/${file}`, import.meta.url), 'utf-8')
      .replace(/^```[\s\S]*?^```/gm, '')
      .matchAll(/^\| `([a-z]+\.[a-z0-9_]+)` \| ([^|]+?) \| ([^|]+?) \|$/gm)]
      .filter(([, id, , unit]) => !unit.startsWith('not measurable') && id !== 'slides.per_8_bars')
      .map(([, id, what, unit]) => ({ id, what, unit })));
}

export function bassMeasures(bassStats, roots, kick) {
  const cache = new WeakMap();
  const statsOf = (output) => {
    if (!cache.has(output)) {
      cache.set(output, bassStats(hitsOf(output, roots), {
        barStarts: Array.from({ length: BARS }, (_, i) => i * BEATS_PER_BAR), end: BARS * BEATS_PER_BAR, bpm: TEMPO,
      }, kick));
    }
    return cache.get(output);
  };
  return checklist().map(({ id, unit }) => ({ id, label: `\`${id}\` (${unit})`, of: (o) => statsOf(o)[id] }));
}

/** One voice on the instrument: notes inside its range, and no two ringing together beyond a legato overlap */
export function playable(output) {
  const notes = notesOf(output);
  return notes.every((n, i) => n.pitch >= RANGE.low && n.pitch <= RANGE.high &&
    (i === 0 || notes[i - 1].beat + notes[i - 1].duration - n.beat <= 0.07));
}

const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const round = (x) => Math.round(x * 100) / 100;

/** A part as text for the judge: per bar its chord, then beat (1-4), note, length in beats and velocity */
export function renderPart(output) {
  return barsOf(notesOf(output), BEATS_PER_BAR, BARS).map((bar, i) =>
    `Bar ${i + 1} (${CHORDS[i]})\n  ${bar.map((n) => `${round(n.pos + 1)}:${NAMES[n.pitch % 12]}${Math.floor(n.pitch / 12) - 1}:${round(n.duration)}:${n.velocity}`).join(' ')}`).join('\n');
}
