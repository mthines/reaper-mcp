// How guitar, bass and drums read back from REAPER connect (knowledge/reference/influences-composition.md).

import { notesOf } from '../lib/midi.mjs';

export const TEMPO = 110;
export const BARS = 16;
export const BEATS_PER_BAR = 4;
/** A seven-string in drop D# to the top of a guitar; lower notes are keyswitches */
export const GUITAR = { low: 27, high: 88 };
export const KEYSWITCH = { mute: 24, slide: 25 };
/** By pitch, so a guitar tuned below this case's own still keeps its low notes */
export const isKeyswitch = (n) => Object.values(KEYSWITCH).includes(n.pitch);

const TOGETHER = 0.07;
/** A keyswitch this far before a note, at most a 32nd, is that note's */
const SWITCH_LEAD = 0.12;
const near = (beats, beat) => beats.some((b) => Math.abs(b - beat) <= TOGETHER);
const share = (xs, test) => (xs.length ? xs.filter(test).length / xs.length : 0);

/** The three parts, by track name; past the 16 bars is left out */
export function partsOf(output, bars = BARS) {
  const part = (name) => notesOf({ ...output, tracks: output.tracks.filter((t) => name.test(t.name)) })
    .filter((n) => n.beat < bars * BEATS_PER_BAR - 0.06);
  return { guitar: part(/guitar/i), bass: part(/bass/i), drums: part(/drum/i) };
}

/** The guitar as what a hand does: one entry per instant, with the technique its keyswitch set */
export function guitarEvents(notes) {
  const switches = notes.filter(isKeyswitch);
  const events = [];
  for (const n of notes.filter((x) => !isKeyswitch(x))) {
    const last = events.at(-1);
    if (last && n.beat - last.beat <= 0.03) {
      last.end = Math.max(last.end, n.beat + n.duration);
      continue;
    }
    const found = switches.find((k) => k.beat <= n.beat + 0.01 && n.beat - k.beat <= SWITCH_LEAD);
    const technique = Object.keys(KEYSWITCH).find((t) => KEYSWITCH[t] === found?.pitch) ?? 'pick';
    events.push({ beat: n.beat, end: n.beat + n.duration, technique });
  }
  return events;
}

/** Cuts: silences of the guitar from an 8th to a bar, inside the passage */
function stops(events) {
  const out = [];
  let end = 0;
  for (const e of events) {
    if (e.beat - end >= 0.45 && e.beat - end <= 4) out.push([end, e.beat]);
    end = Math.max(end, e.end);
  }
  return out;
}

export function connection(output, bars = BARS) {
  const { guitar, bass, drums } = partsOf(output, bars);
  const events = guitarEvents(guitar);
  const onsets = events.map((e) => e.beat);
  const muted = events.filter((e) => e.technique === 'mute').map((e) => e.beat);
  const kicks = drums.filter((n) => n.pitch === 35 || n.pitch === 36).map((n) => n.beat);
  const bassBeats = bass.map((n) => n.beat);
  // A stop is the band's when bass and kick are out too, as the recordings were measured: no kick starts inside the
  // guitar's silence and no bass note sounds into it
  const shared = stops(events).filter(([from, to]) => !kicks.some((k) => k > from + TOGETHER && k < to - TOGETHER) &&
    !bass.some((n) => n.beat < to - TOGETHER && n.beat + n.duration > from + TOGETHER));
  return {
    'kick.on_chugs': share(kicks, (k) => near(muted, k)),
    'bass.follows': share(bassBeats, (b) => near(onsets, b)),
    'stops.per_8_bars': (shared.length * 8) / bars,
    'technique.changes': events.filter((e, i) => i > 0 && e.technique !== events[i - 1].technique).length / bars,
    'guitar.palm_mutes': share(events, (e) => e.technique === 'mute'),
    'guitar.slides': (events.filter((e) => e.technique === 'slide').length * 8) / bars,
    'guitar.hits_per_bar': events.length / bars,
  };
}
