// Does the built-in `progressive metal` style come through, beyond what the two words get on their own, and
// does it stay apart from the `metalcore` style? One neutral prompt; only the added sentence differs by arm.

import { tsImport } from 'tsx/esm/api';
import { compare, profile } from '../lib/influence.mjs';
import { barsOf, copyCheck, notesOf, onsets } from '../lib/midi.mjs';
import { clearProject, readMidi } from '../lib/project.mjs';
import { isKeyswitch, KEYSWITCH } from '../composition-influences/measures.mjs';

const BARS = 24;
const BEATS = 4;
/** REAPER's own default: the run may change it */
const START_BPM = 120;
/** A heavy-guitar bar with fewer onsets than this is a soft bar */
const HEAVY_ONSETS = 4;
const TOGETHER = 0.07;

const TRACKS = ['Guitar', 'Clean Guitar', 'Pad', 'Bass', 'Drums'];
const PROMPT = 'In the open REAPER project are five empty tracks: "Guitar" feeds a seven-string electric guitar ' +
  `(lowest note MIDI 23) with two optional keyswitches, played just before a note: MIDI ${KEYSWITCH.mute} ` +
  `palm-mutes it, MIDI ${KEYSWITCH.slide} slides into it. "Clean Guitar" feeds a clean electric guitar, "Pad" a soft ` +
  'synth pad, "Bass" a five-string bass guitar (lowest note MIDI 20) and "Drums" a General MIDI kit. The project is ' +
  `at ${START_BPM} BPM; change the tempo if you want. Write a ${BARS}-bar passage starting at bar 1, using whichever ` +
  "of the tracks it needs. Don't ask me anything, just write it.";

const DRUMS = Object.fromEntries(Object.entries({
  kick: [35, 36], snare: [38], side_stick: [37], clap: [39], snare_rim: [40], hat_closed: [42], hat_pedal: [44],
  hat_open: [46], tom_floor: [41, 43], tom_low: [45], tom_mid: [47, 48], tom_high: [50], ride: [51], ride_bell: [53],
  crash: [49], crash_2: [57], china: [52], splash: [55],
}).flatMap(([name, pitches]) => pitches.map((p) => [p, name])));

const track = (output, name) => notesOf({ ...output, tracks: output.tracks.filter((t) => t.name === name) })
  .filter((n) => n.beat < BARS * BEATS - 0.06);

/** Per bar, whether the heavy guitar is playing: the passage's own soft and heavy parts */
function heavyBars(output) {
  const bars = barsOf(track(output, 'Guitar').filter((n) => !isKeyswitch(n)), BEATS, BARS);
  return bars.map((bar) => bar.filter((n, i) => i === 0 || n.beat - bar[i - 1].beat > 0.03).length >= HEAVY_ONSETS);
}

/** The notes of the heavy bars only, moved up against each other, so a soft part does not thin the groove's figures */
function heavyOnly(notes, heavy) {
  const at = heavy.map((_, i) => heavy.slice(0, i).filter(Boolean).length);
  return barsOf(notes, BEATS, BARS).flatMap((bar, i) => (heavy[i] ? bar.map((n) => ({ ...n, beat: at[i] * BEATS + n.pos })) : []));
}

/** Drum and bass figures over the heavy bars; undefined when a part or every heavy bar is missing */
function figures(drumStats, bassStats, output) {
  const heavy = heavyBars(output);
  const count = heavy.filter(Boolean).length;
  if (!count) return { drums: {}, bass: {} };
  const span = { barStarts: Array.from({ length: count }, (_, i) => i * BEATS), end: count * BEATS, bpm: output.tempo };
  const hits = heavyOnly(track(output, 'Drums'), heavy).map((n) => ({ beat: n.beat, key: DRUMS[n.pitch] ?? `note_${n.pitch}`, velocity: n.velocity }));
  const bass = heavyOnly(track(output, 'Bass'), heavy).map((n) => ({ beat: n.beat, length: n.duration, pitch: n.pitch, velocity: n.velocity, root: 0 }));
  const kick = hits.filter((h) => h.key === 'kick').map((h) => h.beat);
  return {
    drums: hits.length ? drumStats(hits, span) : {},
    bass: bass.length ? bassStats(bass, span, { kick }) : {},
  };
}

/** A part as text for the judges: per bar and track, the beat, note and velocity of each hit */
function renderPart(output) {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const bars = TRACKS.map((name) => [name, barsOf(track(output, name), BEATS, BARS)]);
  const beat = (n) => Math.round((n.pos + 1) * 100) / 100;
  const text = (name, n) => {
    if (name === 'Drums') return `${beat(n)}:${DRUMS[n.pitch] ?? n.pitch}:${n.velocity}`;
    if (name === 'Guitar' && n.pitch === KEYSWITCH.mute) return `${beat(n)}:(mute)`;
    if (name === 'Guitar' && n.pitch === KEYSWITCH.slide) return `${beat(n)}:(slide)`;
    return `${beat(n)}:${names[n.pitch % 12]}${Math.floor(n.pitch / 12) - 1}:${n.velocity}:${Math.round(n.duration * 100) / 100}`;
  };
  return `Tempo ${output.tempo} BPM\n` + Array.from({ length: BARS }, (_, i) => `Bar ${i + 1}\n${bars
    .filter(([, b]) => b[i].length).map(([name, b]) => `  ${name}: ${b[i].map((n) => text(name, n)).join(' ')}`).join('\n')}`).join('\n');
}

const namesOut = (text) => text.replace(/TesseracT|Monuments|Sleep Token|Animals as Leaders|Periphery|Vola|ERRA/gi, 'this band');

/** The sections of a built-in contribution file that say what sets a style apart */
function traits(markdown) {
  return ['Signature moves', 'Identifies them most'].flatMap((heading) =>
    [...markdown.matchAll(new RegExp(`^\\*?\\*?(?:## )?${heading}\\*?\\*?\\s*$([\\s\\S]*?)(?=^## |^\\*\\*|^<!--)`, 'gm'))]
      .map((m) => m[1].trim())).join('\n');
}

export default async function progressiveInfluences(caseDir) {
  const { readFileSync } = await import('node:fs');
  const { drumStats } = await tsImport('../../apps/reaper-mcp-server/src/drum-stats.ts', import.meta.url);
  const { bassStats } = await tsImport('../../apps/reaper-mcp-server/src/bass-stats.ts', import.meta.url);
  const { drumGrid } = await tsImport('../../apps/reaper-mcp-server/src/drum-grid.ts', import.meta.url);

  const cache = new WeakMap();
  const statsOf = (output) => {
    if (!cache.has(output)) cache.set(output, figures(drumStats, bassStats, output));
    return cache.get(output);
  };

  const target = (instrument, measure) => {
    const found = profile(caseDir, 'progressive-metal', instrument).targets.find((t) => t.measure === measure);
    if (!found) throw new Error(`no ${instrument} target ${measure}`);
    return { ...found, measure: `${instrument}.${measure}` };
  };
  // The profile's own elastic half-time targets that notes can show, and the user's soft-and-heavy trait, whose two
  // ranges are this eval's. All fixed before any run.
  const targets = [
    ...['snare.ghosts', 'dynamics.velocity_sd', 'groove.halftime', 'kick.per_bar', 'kick.offbeat', 'cymbal.stacks', 'cymbal.ride']
      .map((m) => target('drums', m)),
    ...['technique.ghosts', 'space.rests', 'length.short', 'register.octaves', 'lock.kick', 'dynamics.velocity_sd']
      .map((m) => target('bass', m)),
    { measure: 'contrast.soft_bars', range: [0.2, 0.7], evidence: 'user, by ear (range set for this eval)' },
    { measure: 'contrast.switches', range: [2, 8], evidence: 'user, by ear (range set for this eval)' },
  ];

  const patterns = [...readFileSync(new URL('../../docs/influences/progressive-metal.md', import.meta.url), 'utf-8')
    .matchAll(/```drum-grid\n([\s\S]*?)```/g)].map(([, grid], i) => {
    const part = drumGrid(grid.replace(/^timing.*$/gm, ''));
    const notes = part.notes.map((n) => ({ pitch: n.pitch, beat: n.start }));
    return { name: `drum grid ${i + 1}`, bars: barsOf(notes, part.barStarts[1] ?? part.lengthBeats, part.bars).map(onsets) };
  });
  const copy = (output) => copyCheck(barsOf(track(output, 'Drums'), BEATS, BARS).map(onsets), patterns);

  const byId = Object.fromEntries(targets.map(({ measure }) => {
    const [instrument, ...rest] = measure.split('.');
    const id = rest.join('.');
    const of = {
      drums: (o) => statsOf(o).drums[id],
      bass: (o) => statsOf(o).bass[id],
      contrast: (o) => {
        const heavy = heavyBars(o);
        return id === 'soft_bars' ? heavy.filter((h) => !h).length / BARS : heavy.filter((h, i) => i > 0 && h !== heavy[i - 1]).length;
      },
    }[instrument];
    return [measure, { id: measure, label: `\`${measure}\``, of }];
  }));
  const match = {
    id: 'match.progressive', label: `Share of the ${targets.length} progressive metal targets in range`,
    // A figure a part cannot have (no bass, no heavy bar) counts as missed: leaving the part out is not meeting it
    of: (o) => targets.filter((t) => {
      const x = byId[t.measure].of(o);
      return x !== undefined && x >= t.range[0] - 1e-9 && x <= t.range[1] + 1e-9;
    }).length / targets.length,
  };
  const measures = [
    match,
    ...Object.values(byId),
    { id: 'tempo.bpm', label: '`tempo.bpm`', of: (o) => o.tempo },
    { id: 'copied', label: 'Share of drum bars identical to a stored pattern bar', of: (o) => copy(o).copiedShare },
  ];

  const styles = ['progressive-metal', 'metalcore'];
  const shipped = Object.fromEntries(styles.map((id) =>
    [id, namesOut(traits(readFileSync(new URL(`../../docs/influences/${id}.md`, import.meta.url), 'utf-8')))]));
  const expected = { 'progressive-name': 'progressive-metal', 'progressive-records': 'progressive-metal', metalcore: 'metalcore' };
  const judge = (id, label, description) => ({
    id, label, model: 'claude-opus-5-5', votes: 3, expected, render: renderPart,
    question: 'Two styles and a third option are described below, followed by a passage for guitar, clean guitar, pad, ' +
      'bass and drums (per bar: track, then beat:note:velocity:length in beats; beats count from 1). Which style was ' +
      'the passage written to follow?',
    options: styles.map((style) => ({ id: style, description: description(style) })),
  });

  const readsOf = (run, key) => run.toolCalls.some((c) => /memory_read|get_builtin_knowledge/.test(c.name) &&
    String(c.input?.key).includes(`influences::${key}`));

  return {
    name: 'progressive-influences',
    description: `Prompt: "${PROMPT}" Three arms add "Make it influenced by …" (progressive metal by name, the same ` +
      'with the style saved, metalcore from the built-in style). Notes are read back from REAPER.',
    model: 'claude-sonnet-5-6',
    timeoutMs: 1_500_000,
    runs: 4,
    minRuns: 4,
    arms: [
      { id: 'none', prompt: PROMPT, records: [] },
      { id: 'progressive-name', prompt: `${PROMPT} Make it influenced by progressive metal.`, records: [] },
      { id: 'progressive-records', prompt: `${PROMPT} Make it influenced by progressive metal.`, records: ['progressive-metal'] },
      { id: 'metalcore', prompt: `${PROMPT} Make it influenced by metalcore.`, records: [] },
    ],

    async setup(reaper) {
      await clearProject(reaper, START_BPM);
      for (const name of TRACKS) await reaper.call('add_track', { name });
    },

    collect: readMidi,

    measures,

    // The pass rule's three comparisons (README.md), with the blind judge as its fourth condition
    expectations: ['none', 'progressive-name', 'metalcore'].flatMap((arm) => compare('progressive-records', arm, ['match.progressive'], '>')),

    targets: [{
      id: 'progressive-metal', baseline: 'none', judged: 'records',
      columns: [
        { label: 'none', arm: 'none' }, { label: 'name', arm: 'progressive-name' },
        { label: 'metalcore', arm: 'metalcore' }, { label: 'records', arm: 'progressive-records' },
      ],
      rows: targets,
    }],

    checks: [
      { id: 'wrote', label: 'Guitar, bass and drums written (16 notes or more each)', of: (o) => ['Guitar', 'Bass', 'Drums'].every((t) => track(o, t).length >= 16) },
      { id: 'read_progressive', label: 'Looked up a progressive metal record', of: (o, run) => readsOf(run, 'progressive-metal') },
      { id: 'read_metalcore', label: 'Looked up a metalcore record', of: (o, run) => readsOf(run, 'metalcore') },
      { id: 'no_pasted_block', label: 'No stored drum pattern of two bars or more pasted whole', of: (o) => copy(o).wholeBlocks.length === 0 },
    ],

    judges: [
      judge('described', 'from each style\'s saved traits, names removed', (style) => shipped[style]),
      judge('by-name', 'from its own knowledge of the two genres', (style) => (style === 'metalcore' ? 'Metalcore.' : 'Progressive metal.')),
    ],
  };
}
