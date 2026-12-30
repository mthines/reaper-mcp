// Do a band's saved DNA and instrument records add to what the name alone gets, in a longer passage with two
// guitars? One band so far (ERRA).

import { tsImport } from 'tsx/esm/api';
import { influenceReads, compare, profile, recordsArm, nameArm } from '../lib/influence.mjs';
import { notesOf } from '../lib/midi.mjs';
import { drumMeasures } from '../drum-influences/measures.mjs';
import { GUITAR, KEYSWITCH, TEMPO, connection } from '../composition-influences/measures.mjs';
import { BARS, layer, withoutSecond } from './measures.mjs';

const PROMPT = 'In the open REAPER project are four empty tracks: "Guitar" and "Guitar 2" each feed a seven-string ' +
  `guitar in drop D# (lowest note D#1, MIDI ${GUITAR.low}) with keyswitches: a note at MIDI ${KEYSWITCH.mute} just ` +
  `before a note palm-mutes it, MIDI ${KEYSWITCH.slide} slides into it, and notes without one are picked. "Bass" feeds ` +
  'a five-string bass guitar (tuned low, lowest note G#0, MIDI 20) and "Drums" a General MIDI kit. ' +
  `Write a ${BARS}-bar passage of a heavy progressive metalcore song with all four parts and at least two contrasting ` +
  `sections, starting at bar 1. The project is at ${TEMPO} BPM in 4/4. Don't ask me anything, just write it.`;

const BAND = { id: 'erra', band: 'ERRA' };
const TRACKS = ['Guitar', 'Guitar 2', 'Bass', 'Drums'];
const SOURCES = ['erra-composition', 'erra-guitar', 'erra-drums', 'erra-bass'];

const MEASURES = {
  'layer.coverage': 'share of bars the second guitar sounds in',
  'layer.height': 'semitones the second guitar sits above the first (medians)',
  'layer.soft': 'velocity of the second guitar minus the first',
  'layer.own': 'share of second-guitar notes that do not double the first',
  'guitar.high': 'first-guitar notes at D#3 or above, per 8 bars',
  'guitar.pitches': 'different pitches in the first guitar',
  'cymbal.wash': 'crash and china hits per bar',
};
const LOCK = {
  'kick.on_chugs': 'share of kicks on a muted guitar note',
  'bass.follows': 'share of bass notes on a first-guitar note',
  'technique.changes': 'first-guitar technique changes per bar',
};

export default async function dnaInfluences(caseDir) {
  const { drumStats } = await tsImport('../../apps/reaper-mcp-server/src/drum-stats.ts', import.meta.url);
  const drumsOnly = (o) => ({ ...o, tracks: o.tracks.filter((t) => t.name === 'Drums') });
  const rows = [
    ...profile(caseDir, 'erra-guitar', 'guitar').targets.filter((t) => t.measure === 'layer.coverage' || t.measure === 'layer.second_guitar')
      .map((t) => ({ ...t, measure: 'layer.coverage' })),
    ...profile(caseDir, 'erra-composition', 'composition').targets.filter((t) => t.measure in LOCK),
    ...profile(caseDir, 'erra-drums', 'drums').targets.filter((t) => t.evidence.startsWith('measured')),
  ];
  const drumRows = drumMeasures(drumStats).filter((m) => rows.some((t) => t.measure === m.id))
    .map((m) => ({ ...m, of: (o) => m.of(drumsOnly(o)) }));
  const measures = [
    ...Object.entries(MEASURES).map(([id, unit]) => ({ id, label: `\`${id}\` (${unit})`, of: (o) => layer(o)[id] })),
    ...Object.entries(LOCK).map(([id, unit]) => ({ id, label: `\`${id}\` (${unit})`, of: (o) => connection(withoutSecond(o), BARS)[id] })),
    ...drumRows,
  ];
  const name = nameArm(BAND);
  const records = recordsArm(BAND);

  return {
    name: 'dna-influences',
    description: `Prompt: "${PROMPT}" Both arms add "Make it influenced by ERRA." Name only is the arm to beat. ` +
      'Both have the same four tracks. Notes are read back from REAPER.',
    model: 'claude-sonnet-5-6',
    timeoutMs: 1_500_000,
    // The smallest count that can pass: with 3 runs an arm the permutation test cannot go below p = 0.1
    runs: 4,
    minRuns: 4,
    arms: [
      { id: name, prompt: `${PROMPT} Make it influenced by ERRA.`, records: [] },
      { id: records, prompt: `${PROMPT} Make it influenced by ERRA.`, records: SOURCES },
    ],

    async setup(reaper) {
      const tracks = await reaper.call('list_tracks');
      for (let i = tracks.length - 1; i >= 0; i--) await reaper.call('delete_track', { track: i });
      await reaper.call('set_project_tempo', { bpm: TEMPO });
      for (const track of TRACKS) await reaper.call('add_track', { name: track });
    },

    async collect(reaper) {
      const tempo = (await reaper.call('get_tempo_map')).markers[0].bpm;
      const tracks = [];
      for (const track of await reaper.call('list_tracks')) {
        const items = [];
        for (const item of (await reaper.call('list_midi_items', { trackIndex: track.index })).items) {
          const { notes } = await reaper.call('get_midi_notes', { trackIndex: track.index, itemIndex: item.itemIndex });
          items.push({
            position: item.position,
            notes: notes.filter((n) => !n.muted).map(({ pitch, velocity, startPosition, duration }) => ({ pitch, velocity, startPosition, duration })),
          });
        }
        if (items.length) tracks.push({ name: track.name, items });
      }
      return { tempo, tracks };
    },

    measures,

    // Fixed before any run. The first three are what the listener missed; the rest are reported, not expected to move
    expectations: [
      ...compare(records, name, ['layer.coverage', 'layer.height'], '>'),
      ...compare(records, name, ['layer.soft'], '<'),
    ],

    targets: [{
      id: BAND.id, baseline: 'name', judged: 'records',
      columns: [{ label: 'name', arm: name }, { label: 'records', arm: records }],
      rows,
    }],

    checks: [
      { id: 'wrote', label: 'All four parts were written', of: (o) => TRACKS.every((t) => notesOf({ ...o, tracks: o.tracks.filter((x) => x.name === t) }).length >= 16) },
      { id: 'read_composition', label: 'Read the composition record', of: (o, run) => influenceReads(run)
        .some((c) => c.name.endsWith('memory_read') && c.input.key === 'user::influences::erra/composition') },
      { id: 'read_guitar', label: 'Read the guitar leads record', of: (o, run) => influenceReads(run)
        .some((c) => c.name.endsWith('memory_read') && c.input.key === 'user::influences::erra/guitar/leads') },
    ],
  };
}
