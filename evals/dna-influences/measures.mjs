// What the second guitar does in a passage, and what the other parts must not lose when records are read.

import { notesOf } from '../lib/midi.mjs';
import { isKeyswitch } from '../composition-influences/measures.mjs';

export const BARS = 24;
const TOGETHER = 0.07;
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const median = (xs) => (xs.length ? [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] : 0);

/** One track by its exact name, keyswitches and anything past the passage left out */
const track = (output, name, beats) => notesOf({ ...output, tracks: output.tracks.filter((t) => t.name === name) })
  .filter((n) => n.beat < beats - 0.06 && !isKeyswitch(n));

/** Without the second guitar, for the measures of how guitar, bass and drums lock */
export const withoutSecond = (output) => ({ ...output, tracks: output.tracks.filter((t) => t.name !== 'Guitar 2') });

const onsets = (notes) => notes.filter((n, i) => i === 0 || n.beat - notes[i - 1].beat > TOGETHER).length;

export function layer(output, bars = BARS) {
  const beats = bars * 4;
  const main = track(output, 'Guitar', beats);
  const second = track(output, 'Guitar 2', beats);
  const sounding = Array.from({ length: bars }, (_, bar) =>
    second.some((n) => n.beat < (bar + 1) * 4 - TOGETHER && n.beat + n.duration > bar * 4 + TOGETHER));
  const own = second.filter((n) => !main.some((m) => Math.abs(m.beat - n.beat) <= TOGETHER && m.pitch % 12 === n.pitch % 12));
  const drums = notesOf({ ...output, tracks: output.tracks.filter((t) => t.name === 'Drums') }).filter((n) => n.beat < beats - 0.06);
  return {
    'layer.coverage': sounding.filter(Boolean).length / bars,
    // Notes struck per beat while it sounds (2 = 8ths, 4 = 16ths); a chord counts once, a held bar as none
    'layer.speed': second.length ? onsets(second) / (sounding.filter(Boolean).length * 4) : undefined,
    // Without a second guitar there is no height or level to compare
    'layer.height': second.length ? median(second.map((n) => n.pitch)) - median(main.map((n) => n.pitch)) : undefined,
    'layer.soft': second.length ? mean(second.map((n) => n.velocity)) - mean(main.map((n) => n.velocity)) : undefined,
    'layer.own': second.length ? own.length / second.length : undefined,
    'guitar.high': (main.filter((n) => n.pitch >= 51).length * 8) / bars,
    'guitar.pitches': new Set(main.map((n) => n.pitch)).size,
    'cymbal.wash': drums.filter((n) => [49, 52, 55, 57].includes(n.pitch)).length / bars,
  };
}
