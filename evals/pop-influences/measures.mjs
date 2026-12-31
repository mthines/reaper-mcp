// What makes a passage retro dance-pop, as far as MIDI notes show it: a 16-bar verse (bars 1-8) and chorus
// (bars 9-16) on the tracks "Drums", "Bass", "Guitar", "Keys" and "Lead".

import { notesOf } from '../lib/midi.mjs';

export const BARS = 16;
const HALF = BARS / 2;
const TOGETHER = 0.07;
/** How early a note may be and still belong to the bar it leads into, in beats */
const EARLY = 0.06;
const share = (xs, test) => (xs.length ? xs.filter(test).length / xs.length : 0);

const track = (output, name) => notesOf({ ...output, tracks: output.tracks.filter((t) => t.name === name) })
  .filter((n) => n.beat < BARS * 4 - EARLY);
const inBar = (notes, bar) => notes.filter((n) => n.beat >= bar * 4 - EARLY && n.beat < (bar + 1) * 4 - EARLY)
  .map((n) => ({ ...n, pos: Math.max(0, n.beat - bar * 4) }));
const at = (notes, pos) => notes.some((n) => Math.abs(n.pos - pos) <= TOGETHER);
const BEATS = [0, 1, 2, 3];
const bars = [...Array(BARS).keys()];

export function pop(output) {
  const drums = track(output, 'Drums');
  const bass = track(output, 'Bass');
  const pitched = ['Guitar', 'Keys', 'Lead'].map((n) => track(output, n));
  const kicks = drums.filter((n) => n.pitch === 35 || n.pitch === 36);
  const backbeat = drums.filter((n) => n.pitch === 38 || n.pitch === 39 || n.pitch === 40);
  const claps = drums.filter((n) => n.pitch === 39);
  // The chord loop as the bass shows it: the pitch class it starts each bar on
  const roots = bars.map((bar) => inBar(bass, bar)[0]?.pitch % 12);
  const compared = [...Array(HALF).keys()].filter((i) => Number.isFinite(roots[i]) && Number.isFinite(roots[i + HALF]));
  // A bar's bass rhythm, as 16th slots
  const rhythms = bars.map((bar) => [...new Set(inBar(bass, bar).map((n) => Math.round(n.pos * 4)))].join(' ')).filter(Boolean);
  const onsets = (half) => pitched.flat().filter((n) => (n.beat < HALF * 4 - EARLY) === (half === 0))
    .reduce((set, n) => set.add(Math.round(n.beat * 8)), new Set()).size;
  const lastBeat = HALF * 4 - 1;
  const sounds = (notes) => notes.some((n) => n.beat < lastBeat + 1 - TOGETHER && n.beat + n.duration > lastBeat + TOGETHER);
  // The kick alone dropping out: nothing on beat 4 of bar 8, where most earlier verse bars have a kick there
  const kickOnFour = (bar) => inBar(kicks, bar).some((n) => n.pos >= 3 - TOGETHER);
  const kickDrops = !kickOnFour(HALF - 1) && share([...Array(HALF - 1).keys()], kickOnFour) > 0.5;
  const bandStops = bass.length > 0 && !sounds(bass) && pitched.every((p) => !sounds(p));
  const tempo = output.tempo;
  return {
    'tempo.pop': (tempo >= 100 && tempo <= 124) || (tempo >= 145 && tempo <= 172) ? 1 : 0,
    'kick.floor': share(bars, (bar) => BEATS.every((b) => at(inBar(kicks, bar), b))),
    'snare.two_four': share(bars, (bar) => at(inBar(backbeat, bar), 1) && at(inBar(backbeat, bar), 3)),
    'clap.two_four': share(bars, (bar) => at(inBar(claps, bar), 1) && at(inBar(claps, bar), 3)),
    'bass.octaves': (bass.filter((n, i) => i > 0 && Math.abs(n.pitch - bass[i - 1].pitch) === 12).length * 8) / BARS,
    'bass.repeat': rhythms.length ? 1 - new Set(rhythms).size / rhythms.length : 0,
    'loop.same': compared.length ? share(compared, (i) => roots[i] === roots[i + HALF]) : 0,
    // Guitar, keys and lead struck in the verse, against the chorus: below 1 the verse is the barer one
    'verse.bare': onsets(1) ? onsets(0) / onsets(1) : undefined,
    'gap.before_chorus': bandStops || kickDrops ? 1 : 0,
  };
}

/** The parts as text for the judge: per bar, per track, beat (1-4) and pitch of each note */
export function renderPop(output) {
  const names = ['Drums', 'Bass', 'Guitar', 'Keys', 'Lead'];
  const tracks = names.map((n) => [n, track(output, n)]);
  return `Tempo ${output.tempo} BPM. Bars 1-8 are the verse, 9-16 the chorus. Drums are General MIDI note numbers.\n` +
    bars.map((bar) => `Bar ${bar + 1}\n${tracks.map(([name, notes]) => {
      const hits = inBar(notes, bar).map((n) => `${Math.round((n.pos + 1) * 100) / 100}:${n.pitch}`);
      return hits.length ? `  ${name}: ${hits.join(' ')}` : null;
    }).filter(Boolean).join('\n')}`).join('\n');
}
