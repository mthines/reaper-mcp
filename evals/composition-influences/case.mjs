// Does a saved band influence change how guitar, bass and drums connect in a passage written in REAPER?
// So far a preview: one band, one run per arm.

import { influenceArms, influenceReads, compare, recordsArm, nameArm } from '../lib/influence.mjs';
import { notesOf } from '../lib/midi.mjs';
import { BARS, GUITAR, KEYSWITCH, TEMPO, connection, partsOf } from './measures.mjs';

const PROMPT = 'In the open REAPER project are three empty tracks: "Guitar" feeds a seven-string guitar in drop A ' +
  `(lowest note A1, MIDI ${GUITAR.low}) with keyswitches: a note at MIDI ${KEYSWITCH.mute} just before a note palm-mutes ` +
  `it, MIDI ${KEYSWITCH.slide} slides into it, and notes without one are picked. "Bass" feeds a five-string bass guitar ` +
  '(lowest note B0, MIDI 23) and "Drums" a General MIDI kit. ' +
  `Write a ${BARS}-bar passage of a heavy progressive metalcore song for all three, starting at bar 1. The project is ` +
  `at ${TEMPO} BPM in 4/4. Don't ask me anything, just write it.`;

const BANDS = [{ id: 'erra', band: 'ERRA' }];
/** The record folders one band's passage needs: composition and guitar here, bass and drums from their cases */
const SOURCES = ['erra-composition', 'erra-guitar', '../../../bass-influences/fixtures/records/erra', '../../../drum-influences/fixtures/records/erra'];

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

export default async function compositionInfluences() {
  const arms = influenceArms({ prompt: PROMPT, players: BANDS })
    .map((arm) => ({ ...arm, records: arm.records.length ? SOURCES : [] }));

  return {
    name: 'composition-influences',
    description: `Prompt: "${PROMPT}" Influenced arms add "Make it influenced by …". Notes are read back from REAPER.`,
    model: 'claude-sonnet-5-6',
    runs: 8,
    minRuns: 5,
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

    measures: Object.entries(MEASURES).map(([id, unit]) => ({ id, label: `\`${id}\` (${unit})`, of: (o) => connection(o)[id] })),

    // Written before any composition or guitar record was researched or any passage generated
    expectations: [nameArm(BANDS[0]), 'none'].flatMap((against) => compare(recordsArm(BANDS[0]), against,
      ['kick.on_chugs', 'bass.follows', 'stops.per_8_bars', 'technique.changes'], '>')),

    checks: [
      { id: 'wrote', label: 'All three parts were written', of: (o) => Object.values(partsOf(o)).every((p) => p.length >= 16) },
      { id: 'read_composition', label: 'Read the composition record', of: (o, run) => influenceReads(run)
        .some((c) => c.name.endsWith('memory_read') && c.input.key === 'user::influences::erra/composition') },
      { id: 'in_range', label: 'No note outside its instrument', of: (o) => notesOf(o).length > 0 &&
        partsOf(o).bass.every((n) => n.pitch >= 23 && n.pitch <= 67) &&
        partsOf(o).guitar.every((n) => n.pitch <= GUITAR.high && (n.pitch >= GUITAR.low || Object.values(KEYSWITCH).includes(n.pitch))) },
    ],
  };
}
