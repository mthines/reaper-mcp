// Asked for a band by name with nothing else pointing at it, does the part take on the band's style, and do the
// saved records add to that? The prompt names no genre, tuning, tempo or technique of the band.

import { tsImport } from 'tsx/esm/api';
import { influenceReads, compare, matchMeasures, profile, recordsArm, nameArm } from '../lib/influence.mjs';
import { notesOf } from '../lib/midi.mjs';
import { clearProject, readMidi } from '../lib/project.mjs';
import { drumMeasures } from '../drum-influences/measures.mjs';
import { KEYSWITCH, connection } from '../composition-influences/measures.mjs';
import { layer, withoutSecond } from '../dna-influences/measures.mjs';

const BARS = 16;
/** REAPER's own default: the run may change it */
const START_BPM = 120;
const PROMPT = 'In the open REAPER project are four empty tracks: "Guitar" and "Guitar 2" each feed a seven-string ' +
  'electric guitar, "Bass" a five-string bass guitar and "Drums" a General MIDI kit. The guitars reach down to MIDI 23 ' +
  `and the bass to MIDI 20. Each guitar has optional keyswitches, played just before a note: MIDI ${KEYSWITCH.mute} ` +
  `palm-mutes it, MIDI ${KEYSWITCH.slide} slides into it. The project is at ${START_BPM} BPM; change the tempo if you ` +
  `want. Write a ${BARS}-bar passage for two guitars, bass and drums, starting at bar 1. Don't ask me anything, ` +
  'just write it.';

const BAND = { id: 'erra', band: 'ERRA' };
const TRACKS = ['Guitar', 'Guitar 2', 'Bass', 'Drums'];
const SOURCES = ['erra-composition', 'erra-guitar', 'erra-drums', 'erra-bass'];
/** The records are the ones the harder case uses */
const RECORDS = '../dna-influences';
/** As the runner takes them: from this case's fixtures/records folder */
const SEEDED = SOURCES.map((s) => `../../../dna-influences/fixtures/records/${s}`);

/** Guitar 1's notes, keyswitches left out */
const main = (o) => notesOf({ ...o, tracks: o.tracks.filter((t) => t.name === 'Guitar') })
  .filter((n) => !Object.values(KEYSWITCH).includes(n.pitch) && n.beat < BARS * 4 - 0.06);

export default async function neutralInfluences() {
  const { drumStats } = await tsImport('../../apps/reaper-mcp-server/src/drum-stats.ts', import.meta.url);
  const recordsDir = new URL(`${RECORDS}/`, import.meta.url).pathname;
  const drumsOnly = (o) => ({ ...o, tracks: o.tracks.filter((t) => t.name === 'Drums') });

  // What makes a part ERRA's, as far as notes show it, from the records' own targets: fixed before any run, except
  // layer.speed, added before the records arm was rerun
  const targets = [
    { measure: 'tempo.bpm', range: [110, 135], evidence: 'measured (five songs)' },
    { measure: 'guitar.lowest', range: [23, 29], evidence: 'measured tuning (drop D# to drop F)' },
    ...profile(recordsDir, 'erra-guitar', 'guitar').targets.filter((t) => t.measure === 'layer.second_guitar')
      .map((t) => ({ ...t, measure: 'layer.coverage' })),
    ...profile(recordsDir, 'erra-guitar', 'guitar').targets.filter((t) => t.measure === 'layer.speed'),
    ...profile(recordsDir, 'erra-composition', 'composition').targets
      .filter((t) => ['kick.on_chugs', 'bass.follows'].includes(t.measure)),
    ...profile(recordsDir, 'erra-drums', 'drums').targets.filter((t) => t.evidence.startsWith('measured')),
  ];
  const drumRows = drumMeasures(drumStats).filter((m) => targets.some((t) => t.measure === m.id))
    .map((m) => ({ ...m, of: (o) => m.of(drumsOnly(o)) }));
  const own = {
    'tempo.bpm': ['tempo', (o) => o.tempo],
    'guitar.lowest': ['lowest first-guitar note (MIDI)', (o) => (main(o).length ? Math.min(...main(o).map((n) => n.pitch)) : undefined)],
    'layer.coverage': ['share of bars the second guitar sounds in', (o) => layer(o, BARS)['layer.coverage']],
    'layer.speed': ['second-guitar notes per beat (2 = 8ths, 4 = 16ths)', (o) => layer(o, BARS)['layer.speed']],
    'layer.height': ['semitones the second guitar sits above the first', (o) => layer(o, BARS)['layer.height']],
    'kick.on_chugs': ['share of kicks on a muted guitar note', (o) => connection(withoutSecond(o), BARS)['kick.on_chugs']],
    'bass.follows': ['share of bass notes on a first-guitar note', (o) => connection(withoutSecond(o), BARS)['bass.follows']],
    'cymbal.wash': ['crash and china hits per bar', (o) => layer(o, BARS)['cymbal.wash']],
  };
  const measures = [
    ...Object.entries(own).map(([id, [unit, of]]) => ({ id, label: `\`${id}\` (${unit})`, of })),
    ...drumRows,
  ];
  const byId = Object.fromEntries(measures.map((m) => [m.id, m]));
  measures.push(...matchMeasures([BAND], { [BAND.id]: { targets } }, byId));
  const name = nameArm(BAND);
  const records = recordsArm(BAND);

  return {
    name: 'neutral-influences',
    description: `Prompt: "${PROMPT}" Influenced arms add "Make it influenced by ERRA." Notes are read back from REAPER.`,
    model: 'claude-sonnet-5-6',
    timeoutMs: 1_500_000,
    runs: 4,
    minRuns: 4,
    arms: [
      { id: 'none', prompt: PROMPT, records: [] },
      { id: name, prompt: `${PROMPT} Make it influenced by ERRA.`, records: [] },
      { id: records, prompt: `${PROMPT} Make it influenced by ERRA.`, records: SEEDED },
    ],

    async setup(reaper) {
      await clearProject(reaper, START_BPM);
      for (const track of TRACKS) await reaper.call('add_track', { name: track });
    },

    collect: readMidi,

    measures,

    expectations: [
      ...compare(name, 'none', ['match.erra'], '>'),
      ...compare(records, 'none', ['match.erra', 'layer.coverage', 'layer.height'], '>'),
      ...compare(records, name, ['match.erra', 'layer.height', 'layer.speed'], '>'),
      // Added for the listener's "way faster", before the records runs were redone
      ...compare(records, 'none', ['layer.speed'], '>'),
    ],

    targets: [{
      id: BAND.id, baseline: 'none', judged: 'records',
      columns: [{ label: 'none', arm: 'none' }, { label: 'name', arm: name }, { label: 'records', arm: records }],
      rows: targets.filter((t) => byId[t.measure]),
    }],

    checks: [
      { id: 'wrote', label: 'All four parts were written', of: (o) => TRACKS.every((t) => notesOf({ ...o, tracks: o.tracks.filter((x) => x.name === t) }).length >= 8) },
      { id: 'read_composition', label: 'Read the composition record', of: (o, run) => influenceReads(run)
        .some((c) => c.name.endsWith('memory_read') && c.input.key === 'user::influences::erra/composition') },
    ],
  };
}
