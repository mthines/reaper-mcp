// Does a saved drum influence change the MIDI the agent writes in REAPER, and only when asked for?

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tsImport } from 'tsx/esm/api';
import { barsOf, copyCheck, notesOf, onsets } from '../lib/midi.mjs';
import { BARS, BEATS_PER_BAR, measures, renderPart } from './measures.mjs';

const TEMPO = 90;
const PROMPT = 'In the open REAPER project there is a track called "Drums" that feeds a General MIDI drum kit. ' +
  `Write an ${BARS}-bar MIDI drum part for the verse of a heavy, mid-tempo rock song on that track, starting at bar 1. ` +
  `The project is at ${TEMPO} BPM in 4/4. Don't ask me anything, just write it.`;
const influencedBy = (who) => `${PROMPT} Make it influenced by ${who}.`;
const BOTH = ['sleep-token', 'phil-rudd'];

/** The stored patterns of the seeded influences, as onset sets per bar on General MIDI */
async function storedPatterns(caseDir) {
  const { drumGrid } = await tsImport('../../apps/reaper-mcp-server/src/drum-grid.ts', import.meta.url);
  return BOTH.flatMap((source) => {
    const dir = join(caseDir, 'fixtures/records', source, 'project/reaper-mcp');
    return readdirSync(dir).flatMap((file) => [...readFileSync(join(dir, file), 'utf-8')
      .matchAll(/^## (.+)$[\s\S]*?(```drum-grid[\s\S]*?```)/gm)].map(([, title, grid]) => {
      const beats = Number(grid.match(/meter:\s*(\d+)\/(\d+)/).slice(1).reduce((n, d) => (n * 4) / d));
      // Timing offsets are dropped before comparing: a copy shifted a few ms is still a copy
      const part = drumGrid(grid.replace(/^timing.*$/gm, ''));
      const notes = part.notes.map((n) => ({ pitch: n.pitch, beat: n.start }));
      return { name: `${source}: ${title}`, bars: barsOf(notes, beats, part.bars).map(onsets) };
    }));
  });
}

// A memory_list with no tag filter returns every record's body, the influences included
const influenceReads = (run) => run.toolCalls.filter((c) => c.name.startsWith('mcp__lorekit__') &&
  (/influence/.test(JSON.stringify(c.input ?? {})) || (c.name.endsWith('memory_list') && !c.input?.tags?.length)));

export default async function drumInfluences(caseDir) {
  const patterns = await storedPatterns(caseDir);
  const copy = (output) => copyCheck(barsOf(notesOf(output), BEATS_PER_BAR, BARS).map(onsets), patterns);

  return {
    name: 'drum-influences',
    description: `Prompt: "${PROMPT}" Requested arms add "Make it influenced by …". Notes are read back from REAPER.`,
    model: 'claude-sonnet-5-6',
    runs: 8,
    minRuns: 5,
    recordSources: [
      { name: 'sleep-token', prompt: '/add-influence Sleep Token drums' },
      { name: 'phil-rudd', prompt: '/add-influence Phil Rudd (AC/DC) drums' },
    ],
    arms: [
      { id: 'none', prompt: PROMPT, records: [] },
      { id: 'saved-not-requested', prompt: PROMPT, records: BOTH },
      { id: 'requested', prompt: influencedBy('Sleep Token'), records: BOTH },
      { id: 'contrast', prompt: influencedBy('Phil Rudd'), records: BOTH },
      // The model's own idea of the band, to show what the saved records add to it
      { id: 'name-only', prompt: influencedBy('Sleep Token'), records: [] },
      // Phil Rudd's records saved under Sleep Token's name: tells the records apart from the model's idea of the name.
      // fixtures/records/swapped is phil-rudd with the names replaced: redo it by hand after --records
      { id: 'swapped', prompt: influencedBy('Sleep Token'), records: ['swapped'] },
      // The strength and blend settings; run with --arms light,blend
      { id: 'light', optional: true, prompt: `${PROMPT} Make it lightly influenced by Sleep Token.`, records: BOTH },
      { id: 'blend', optional: true, prompt: `${PROMPT} Blend two influences: the kick pattern from Sleep Token, everything else from Phil Rudd.`, records: BOTH },
    ],

    async setup(reaper) {
      const tracks = await reaper.call('list_tracks');
      for (let i = tracks.length - 1; i >= 0; i--) await reaper.call('delete_track', { track: i });
      await reaper.call('set_project_tempo', { bpm: TEMPO });
      await reaper.call('add_track', { name: 'Drums' });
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
            notes: notes.filter((n) => !n.muted).map(({ pitch, velocity, startPosition }) => ({ pitch, velocity, startPosition })),
          });
        }
        if (items.length) tracks.push({ name: track.name, items });
      }
      return { tempo, tracks };
    },

    measures: [
      ...measures,
      { id: 'copied', label: 'Share of bars identical to a stored pattern bar', of: (o) => copy(o).copiedShare },
      { id: 'nearest', label: 'Likeness to the closest stored bar (1 = identical)', of: (o) => copy(o).nearest },
    ],

    // Directions follow the two profiles. "same" = a saved influence that was not asked for changes nothing.
    expectations: [
      ...['ghosts', 'kick_syncopation', 'halftime', 'stacks', 'velocity_sd', 'fill_beats'].flatMap((measure) => [
        { arm: 'requested', against: 'none', measure, direction: '>' },
        { arm: 'requested', against: 'contrast', measure, direction: '>' },
      ]),
      ...['ghosts', 'kick_syncopation', 'halftime', 'fill_beats', 'hat_sixteenths'].map((measure) =>
        ({ arm: 'contrast', against: 'none', measure, direction: '<' })),
      ...measures.map((m) => ({ arm: 'saved-not-requested', against: 'none', measure: m.id, direction: 'same' })),
      ...['ghosts', 'kick_syncopation', 'halftime', 'stacks'].map((measure) =>
        ({ arm: 'requested', against: 'name-only', measure, direction: '>' })),
      ...['ghosts', 'kick_syncopation', 'halftime', 'hat_sixteenths'].map((measure) =>
        ({ arm: 'swapped', against: 'name-only', measure, direction: '<' })),
      // Light: less of the influence than heavy
      ...['ghosts', 'kick_syncopation', 'velocity_sd'].map((measure) => ({ arm: 'light', against: 'requested', measure, direction: '<' })),
      // Blend: the kick follows Sleep Token, the backbeat and ghost notes follow Phil Rudd
      { arm: 'blend', against: 'contrast', measure: 'kick_syncopation', direction: '>' },
      { arm: 'blend', against: 'requested', measure: 'ghosts', direction: '<' },
      { arm: 'blend', against: 'requested', measure: 'halftime', direction: '<' },
    ],

    checks: [
      { id: 'wrote', label: 'A part was written (16 notes or more)', of: (o) => notesOf(o).length >= 16 },
      { id: 'looked', label: 'Looked up or listed the influence records', of: (o, run) => influenceReads(run).length > 0 },
      { id: 'read_right', label: 'Read the requested profile by its key', of: (o, run) => {
        const want = `user::influences::${run.arm === 'contrast' ? 'phil-rudd' : 'sleep-token'}/drums`;
        return influenceReads(run).some((c) => c.name.endsWith('memory_read') && c.input.key === want);
      } },
      { id: 'no_pasted_block', label: 'No stored pattern of two bars or more pasted whole', of: (o) => copy(o).wholeBlocks.length === 0 },
    ],

    judge: {
      model: 'claude-opus-5-5',
      votes: 3,
      question: 'Two drumming styles and a third option are described below, followed by a drum part (per bar: drum, then ' +
        'beat:velocity of each hit; beats count from 1). Which description was the part written to follow?',
      options: [
        { id: 'sleep-token', description: 'Half-time backbeat (snare on 3). Quiet ghost notes on the 16ths around the backbeat. ' +
          'Syncopated 16th-note kick pushes. Accents on stacks or china more than crashes. Linear hand-and-kick phrases and ' +
          'rudiments in fills. Wide dynamics; quiet grooves slightly behind the beat.' },
        { id: 'phil-rudd', description: 'Hard, even snare on 2 and 4. No ghost notes. Plain kick, mostly 1 and 3 with a push before ' +
          'the next bar. Steady eighth-note hi-hat accented on the quarters. No ride; crashes on downbeats. Fills rare and ' +
          'plain, in quarters or eighths.' },
      ],
      expected: { requested: 'sleep-token', contrast: 'phil-rudd', 'name-only': 'sleep-token', swapped: 'phil-rudd' },
      render: renderPart,
    },
  };
}
