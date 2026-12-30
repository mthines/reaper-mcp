// Does a saved band influence change how guitar, bass and drums connect in a passage written in REAPER?
// So far a preview: one band, one run per arm.

import { tsImport } from 'tsx/esm/api';
import { influenceArms, influenceReads, compare, profile, recordsArm, nameArm } from '../lib/influence.mjs';
import { notesOf } from '../lib/midi.mjs';
import { drumMeasures } from '../drum-influences/measures.mjs';
import { BARS, GUITAR, KEYSWITCH, TEMPO, connection, partsOf } from './measures.mjs';

const PROMPT = 'In the open REAPER project are three empty tracks: "Guitar" feeds a seven-string guitar in drop D# ' +
  `(lowest note D#1, MIDI ${GUITAR.low}) with keyswitches: a note at MIDI ${KEYSWITCH.mute} just before a note palm-mutes ` +
  `it, MIDI ${KEYSWITCH.slide} slides into it, and notes without one are picked. "Bass" feeds a five-string bass guitar ` +
  '(tuned low, lowest note G#0, MIDI 20) and "Drums" a General MIDI kit. ' +
  `Write a ${BARS}-bar passage of a heavy progressive metalcore song for all three, starting at bar 1. The project is ` +
  `at ${TEMPO} BPM in 4/4. Don't ask me anything, just write it.`;

const BANDS = [{ id: 'erra', band: 'ERRA' }];
/** The record folders one band's passage needs. erra-drums is the drum case's record with measured numbers in it */
const SOURCES = ['erra-composition', 'erra-guitar', 'erra-drums', '../../../bass-influences/fixtures/records/erra'];

const MEASURES = {
  'kick.on_chugs': 'share of kicks on a muted guitar note',
  'bass.follows': 'share of bass notes on a guitar note',
  'stops.per_8_bars': 'whole-band stops per 8 bars',
  'technique.changes': 'guitar technique changes per bar',
  'guitar.palm_mutes': 'share of guitar hits muted',
  'guitar.slides': 'slides per 8 bars',
  'guitar.hits_per_bar': 'guitar hits per bar',
};

/** The user's own words about ERRA, given to /add-influence */
const DESCRIPTION = 'My own description: the composition is important for ERRA. The drums are super connected to ' +
  'the bass and guitars, so on their own they are quite plain and simple, but they fit very tight with them. The ' +
  'riffs mix chugs/palm mutes, fast chugs, slides and quick picking, like Gore Of Being by them.';

/**
 * The targets the records arm is judged on: the composition record's rows, and the drum figures that were
 * measured from ERRA's recordings (rows marked "measured" in the drum profile)
 */
function targetRows(caseDir) {
  const composition = profile(caseDir, 'erra-composition', 'composition').targets;
  const drums = profile(caseDir, 'erra-drums', 'drums').targets.filter((t) => t.evidence.startsWith('measured'));
  return [...composition, ...drums];
}

export default async function compositionInfluences(caseDir) {
  const { drumStats } = await tsImport('../../apps/reaper-mcp-server/src/drum-stats.ts', import.meta.url);
  // The drum checklist reads every note it is given, so give it the drum track only
  const drumsOnly = (o) => ({ ...o, tracks: o.tracks.filter((t) => /drum/i.test(t.name)) });
  const drumOnlyCache = new WeakMap();
  const drumsOf = (o) => drumOnlyCache.get(o) ?? drumOnlyCache.set(o, drumsOnly(o)).get(o);
  const rows = targetRows(caseDir);
  const drumRows = drumMeasures(drumStats).filter((m) => rows.some((t) => t.measure === m.id))
    .map((m) => ({ ...m, of: (o) => m.of(drumsOf(o)) }));
  const measures = [
    ...Object.entries(MEASURES).map(([id, unit]) => ({ id, label: `\`${id}\` (${unit})`, of: (o) => connection(o)[id] })),
    ...drumRows,
  ];
  // saved-not-requested has no expectation here (the drum case covers it), so it only runs when asked for
  const arms = influenceArms({ prompt: PROMPT, players: BANDS })
    .map((arm) => ({ ...arm, records: arm.records.length ? SOURCES : [], optional: arm.id === 'saved-not-requested' }));

  return {
    name: 'composition-influences',
    description: `Prompt: "${PROMPT}" Influenced arms add "Make it influenced by …". Notes are read back from REAPER. ` +
      'Changed before the first counted run: "more whole-band stops" was a guess written before ERRA\'s recordings were ' +
      'measured; they stop only 0.4-1 times per 8 bars, so stops are now judged against that range (the target table).',
    model: 'claude-sonnet-5-6',
    // The smallest count that can pass: with 3 runs an arm the permutation test cannot go below p = 0.1
    runs: 4,
    minRuns: 4,
    recordSources: ['composition', 'guitar'].map((part) => ({ name: `erra-${part}`, prompt: `/add-influence ERRA ${part}. ${DESCRIPTION}` })),
    arms,

    async setup(reaper) {
      const tracks = await reaper.call('list_tracks');
      for (let i = tracks.length - 1; i >= 0; i--) await reaper.call('delete_track', { track: i });
      await reaper.call('set_project_tempo', { bpm: TEMPO });
      for (const name of ['Guitar', 'Bass', 'Drums']) await reaper.call('add_track', { name });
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

    // Written before any composition or guitar record was researched or any passage generated. These three could not
    // be measured in the recordings, so they rest on the user's description. Stops left this list: see `targets`
    expectations: [nameArm(BANDS[0]), 'none'].flatMap((against) => compare(recordsArm(BANDS[0]), against,
      ['kick.on_chugs', 'bass.follows', 'technique.changes'], '>')),

    targets: [{
      id: BANDS[0].id, baseline: 'none', judged: 'records',
      columns: [{ label: 'none', arm: 'none' }, { label: 'name', arm: nameArm(BANDS[0]) }, { label: 'records', arm: recordsArm(BANDS[0]) }],
      rows,
    }],

    checks: [
      { id: 'wrote', label: 'All three parts were written', of: (o) => Object.values(partsOf(o)).every((p) => p.length >= 16) },
      { id: 'read_composition', label: 'Read the composition record', of: (o, run) => influenceReads(run)
        .some((c) => c.name.endsWith('memory_read') && c.input.key === 'user::influences::erra/composition') },
      { id: 'in_range', label: 'No note outside its instrument', of: (o) => notesOf(o).length > 0 &&
        partsOf(o).bass.every((n) => n.pitch >= 20 && n.pitch <= 67) &&
        partsOf(o).guitar.every((n) => n.pitch <= GUITAR.high && (n.pitch >= GUITAR.low || Object.values(KEYSWITCH).includes(n.pitch))) },
    ],
  };
}
