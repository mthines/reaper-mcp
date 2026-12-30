// The bass checklist as numbers over the notes read back from REAPER. The measuring itself is the server's
// bass-stats.ts, which note_grid_to_midi also uses; this gives it each note's chord and the drums' kick.

import { readFileSync } from 'node:fs';
import { barsOf, notesOf } from '../lib/midi.mjs';

export const BEATS_PER_BAR = 4;
export const BARS = 16;
export const TEMPO = 90;
/** A five-string tuned low: G#0 to G4 */
export const RANGE = { low: 20, high: 67 };

/** Bars 1-8: a soft verse. Bars 9-16: a heavy chorus */
export const VERSE = ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'C', 'D'];
export const CHORUS = ['C', 'D', 'Em', 'G', 'C', 'D', 'Em', 'Em'];
export const CHORDS = [...VERSE, ...CHORUS];
const SOFT_BARS = VERSE.length;

/** The drum part the bass plays against: sparse in the verse, syncopated in the chorus */
export const DRUMS = [
  '```drum-grid\nmeter: 4/4\nstep: 1/16\nrepeat: 4\nvelocity: x=62-76',
  'hat_closed | x... x... x... x... | x... x... x... x... |',
  'side_stick | .... .... x... .... | .... .... x... .... |',
  'kick       | x... .... .... .... | x... .... ..x. .... |',
  '```',
  '```drum-grid\nmeter: 4/4\nstep: 1/16\nrepeat: 4',
  'crash      | x... .... .... .... | .... .... .... .... |',
  'hat_closed | ..x. x.x. x.x. x.x. | x.x. x.x. x.x. x.x. |',
  'snare      | .... .... x... .... | .... .... x... .... |',
  'kick       | x..x ..x. .... .x.. | x..x ..x. ..x. ...x |',
  '```',
].join('\n');

/** The rhythm guitar: a clean arpeggio, then palm-muted chugs that leave the kick in places */
export const GUITAR = [
  "```note-grid\nmeter: 4/4\nstep: 1/16\nrepeat: 8\nchords: CHORDS_HERE\nvelocity: x=58-72",
  "guitar | 1 - 5 - 1' - 3' - 5 - - - 1' - - - |",
  '```',
  "```note-grid\nmeter: 4/4\nstep: 1/16\nrepeat: 4\nchords: CHORDS_HERE",
  "guitar | 1+5+1' . . 1:mute . . 1:mute . . . 1+5 - . . 1:mute . | 1+5+1' . . 1:mute . . 1:mute . . 1:mute . . 1+5 - - - |",
  '```',
].join('\n');

/** The two bass parts read back: the synth track, and everything else as bass guitar */
export function partsOf(output) {
  const isSynth = (track) => /synth/i.test(track.name);
  const within = (tracks) => notesOf({ ...output, tracks }).filter((n) => n.beat < BARS * BEATS_PER_BAR - 0.06);
  return { bass: within(output.tracks.filter((t) => !isSynth(t))), synth: within(output.tracks.filter(isSynth)) };
}

const barOf = (note) => Math.min(BARS - 1, Math.max(0, Math.floor((note.beat + 0.06) / BEATS_PER_BAR)));

/** Everything heard as bass, with the chord under each note: a doubled note counts once, as the bass guitar's */
export function hitsOf(output, roots) {
  const { bass, synth } = partsOf(output);
  return [...bass, ...synth.filter((s) => !bass.some((b) => Math.abs(b.beat - s.beat) <= 0.06))]
    .sort((a, b) => a.beat - b.beat)
    .map((n) => ({ beat: n.beat, length: n.duration, pitch: n.pitch, velocity: n.velocity, root: roots[barOf(n)] }));
}

/** Which of the two plays where, as shares of bars */
export function synthStats(output) {
  const { bass, synth } = partsOf(output);
  const barsWith = (notes) => new Set(notes.map(barOf));
  const [b, s] = [barsWith(bass), barsWith(synth)];
  const share = (from, to, test) => {
    let n = 0;
    for (let bar = from; bar < to; bar++) if (test(bar)) n++;
    return n / (to - from);
  };
  return {
    'synth.soft': share(0, SOFT_BARS, (bar) => s.has(bar)),
    'synth.heavy': share(SOFT_BARS, BARS, (bar) => s.has(bar)),
    'synth.layered': share(0, BARS, (bar) => s.has(bar) && b.has(bar)),
  };
}

/** Every id of the shared and bass checklists that notes read back can show: slides need a plugin's keyswitch */
function checklist() {
  return ['influences.md', 'influences-bass.md'].flatMap((file) =>
    [...readFileSync(new URL(`../../knowledge/reference/${file}`, import.meta.url), 'utf-8')
      .replace(/^```[\s\S]*?^```/gm, '')
      .matchAll(/^\| `([a-z]+\.[a-z0-9_]+)` \| ([^|]+?) \| ([^|]+?) \|$/gm)]
      .filter(([, id, , unit]) => !unit.startsWith('not measurable') && id !== 'slides.per_8_bars')
      .map(([, id, what, unit]) => ({ id, what, unit })));
}

export function bassMeasures(bassStats, roots, against) {
  const cache = new WeakMap();
  const statsOf = (output) => {
    if (!cache.has(output)) {
      cache.set(output, {
        ...bassStats(hitsOf(output, roots), {
          barStarts: Array.from({ length: BARS }, (_, i) => i * BEATS_PER_BAR), end: BARS * BEATS_PER_BAR, bpm: TEMPO,
        }, against),
        ...synthStats(output),
      });
    }
    return cache.get(output);
  };
  return checklist().map(({ id, unit }) => ({ id, label: `\`${id}\` (${unit})`, of: (o) => statsOf(o)[id] }));
}

/** The bass guitar as one player can play it: inside its range, no two notes ringing beyond a legato overlap */
export function playable(output) {
  const notes = partsOf(output).bass;
  return notes.every((n, i) => n.pitch >= RANGE.low && n.pitch <= RANGE.high &&
    (i === 0 || notes[i - 1].beat + notes[i - 1].duration - n.beat <= 0.07));
}

const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const round = (x) => Math.round(x * 100) / 100;

/** A part as text for the judge: per bar its chord, then per instrument beat (1-4), note, length and velocity */
export function renderPart(output) {
  const { bass, synth } = partsOf(output);
  const [b, s] = [bass, synth].map((notes) => barsOf(notes, BEATS_PER_BAR, BARS));
  const line = (label, notes) => (notes.length
    ? `\n  ${label}: ${notes.map((n) => `${round(n.pos + 1)}:${NAMES[n.pitch % 12]}${Math.floor(n.pitch / 12) - 1}:${round(n.duration)}:${n.velocity}`).join(' ')}` : '');
  return CHORDS.map((chord, i) => `Bar ${i + 1} (${chord})${line('bass guitar', b[i])}${line('synth bass', s[i])}`).join('\n');
}
