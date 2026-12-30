// Does a saved bass influence change the line the agent writes in REAPER, beyond what the player's name
// alone does, and can the three players be told apart?

import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { tsImport } from 'tsx/esm/api';
import { barsOf, copyCheck, notesOf } from '../lib/midi.mjs';
import {
  compare, influenceArms, judges, matchMeasures, patternsIn, profile, profileExpectations, profileTargets, readChecks,
} from '../lib/influence.mjs';
import { BARS, BEATS_PER_BAR, CHORDS, CHORUS, DRUMS, TEMPO, VERSE, bassMeasures, hitsOf, playable, renderPart } from './measures.mjs';

const PROMPT = 'In the open REAPER project the track "Drums" holds the drum part of a heavy, mid-tempo progressive metal ' +
  'song (General MIDI), and the track "Bass" is empty and feeds a five-string bass instrument (lowest note B0, ' +
  `MIDI 23; no keyswitches). Write a ${BARS}-bar MIDI bass line on "Bass" for it, starting at bar 1: bars 1-8 are ` +
  `the verse, bars 9-16 the chorus. One chord per bar. Verse: ${VERSE.join(' ')}. Chorus: ${CHORUS.join(' ')}. ` +
  `Include fills where a bass player would play them. The project is at ${TEMPO} BPM in 4/4. Don't ask me anything, just write it.`;

const PLAYERS = [
  { id: 'sleep-token', band: 'Sleep Token', recordPrompt: '/add-influence Sleep Token bass' },
  { id: 'tesseract', band: 'TesseracT', recordPrompt: '/add-influence TesseracT bass' },
  { id: 'erra', band: 'ERRA', recordPrompt: '/add-influence ERRA bass' },
];

/** A ranked list with every name taken out, for the judge */
const anonymous = (text) => text.replace(/Sleep Token|TesseracT|ERRA|Amos Williams|Amos|Williams|Conner Hesse|Conner|Hesse|\bIII\b/gi, 'this player');

export default async function bassInfluences(caseDir) {
  const source = '../../apps/reaper-mcp-server/src';
  const { drumGrid } = await tsImport(`${source}/drum-grid.ts`, import.meta.url);
  const { noteGrid, parseChord } = await tsImport(`${source}/note-grid.ts`, import.meta.url);
  const { bassStats } = await tsImport(`${source}/bass-stats.ts`, import.meta.url);

  const drums = drumGrid(DRUMS);
  const kick = drums.hits.filter((h) => h.key === 'kick').map((h) => h.beat);
  const roots = CHORDS.map((c) => parseChord(c).root);

  /** A bar as its onsets and each note's distance above the chord root, so a transposed copy still shows */
  const shapes = (notes, rootOf) => barsOf(notes, BEATS_PER_BAR, Math.ceil(Math.max(0, ...notes.map((n) => n.beat + 0.1)) / BEATS_PER_BAR))
    .map((bar, i) => new Set(bar.map((n) => `${(n.pitch - rootOf(i) + 120) % 12}@${Math.round(n.pos * 12)}`)));
  // Stored patterns are degrees; read over E minor they become distances from the root
  const patterns = patternsIn(caseDir, PLAYERS.map((p) => p.id), 'note-grid').map(({ name, grid }) => {
    const part = noteGrid(grid.replace(/^(timing|chords).*$/gm, ''), { chords: ['Em'], low: 23 });
    return { name, bars: shapes(part.hits, () => 4) };
  });
  const copy = (output) => {
    const notes = notesOf(output).filter((n) => n.beat < BARS * BEATS_PER_BAR - 0.06);
    return copyCheck(shapes(notes, (i) => roots[i]), patterns);
  };

  const profiles = Object.fromEntries(PLAYERS.map((p) => [p.id, profile(caseDir, p.id, 'bass')]).filter(([, p]) => p));
  const known = PLAYERS.filter((p) => profiles[p.id]);
  const checklist = bassMeasures(bassStats, roots, kick);
  const byId = Object.fromEntries(checklist.map((m) => [m.id, m]));
  const measures = [
    ...matchMeasures(known, profiles, byId),
    ...checklist,
    { id: 'copied', label: 'Share of bars identical to a stored pattern bar', of: (o) => copy(o).copiedShare },
    { id: 'nearest', label: 'Likeness to the closest stored bar (1 = identical)', of: (o) => copy(o).nearest },
  ];

  return {
    name: 'bass-influences',
    description: `Prompt: "${PROMPT}" Influenced arms add "Make it influenced by …". Notes are read back from REAPER.`,
    model: 'claude-sonnet-5-6',
    runs: 8,
    minRuns: 5,
    recordSources: PLAYERS.map((p) => ({ name: p.id, prompt: p.recordPrompt })),
    arms: influenceArms({ prompt: PROMPT, players: PLAYERS }),

    async setup(reaper) {
      const tracks = await reaper.call('list_tracks');
      for (let i = tracks.length - 1; i >= 0; i--) await reaper.call('delete_track', { track: i });
      await reaper.call('set_project_tempo', { bpm: TEMPO });
      await reaper.call('add_track', { name: 'Drums' });
      await reaper.call('add_track', { name: 'Bass' });
      const path = join(tmpdir(), `eval-drums-${process.pid}-${Date.now()}.mid`);
      await reaper.call('drum_grid_to_midi', { grid: DRUMS, bpm: TEMPO, outputPath: path });
      await reaper.call('import_midi_file', { path, trackIndex: 0, position: 0 });
    },

    // Every track but the drums: an agent may write on a track of its own
    async collect(reaper) {
      const tempo = (await reaper.call('get_tempo_map')).markers[0].bpm;
      const tracks = [];
      for (const track of await reaper.call('list_tracks')) {
        if (track.name === 'Drums') continue;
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

    // Written before any record was researched or line generated. "same" = a saved, unrequested influence changes nothing.
    expectations: [
      ...compare('saved-not-requested', 'none', [
        'density.per_bar', 'rhythm.offbeat', 'lock.kick', 'register.octaves', 'length.short', 'notes.root', 'technique.ghosts', 'fills.per_8_bars',
      ], 'same'),
      ...profileExpectations(PLAYERS, known),
    ],

    targets: profileTargets(known, profiles, byId),

    checks: [
      { id: 'wrote', label: 'A line was written (32 notes or more)', of: (o) => hitsOf(o, roots).length >= 32 },
      ...readChecks(PLAYERS, 'bass'),
      { id: 'playable', label: 'One voice, inside the five-string range', of: playable },
      { id: 'no_pasted_block', label: 'No stored pattern of two bars or more pasted whole', of: (o) => copy(o).wholeBlocks.length === 0 },
    ],

    judges: judges({ players: PLAYERS, profiles, instrument: 'bass', player: 'bass player', format: 'per bar its chord, then beat:note:length in beats:velocity; beats count from 1', render: renderPart, scrub: anonymous }),
  };
}
