// Does a saved drum influence change the MIDI the agent writes in REAPER, beyond what the drummer's name
// alone does, and can the three drummers be told apart?

import { tsImport } from 'tsx/esm/api';
import { barsOf, copyCheck, notesOf, onsets } from '../lib/midi.mjs';
import {
  compare, influenceArms, judges, matchMeasures, nameArm, patternsIn, profile, profileExpectations, profileTargets, readChecks, recordsArm,
} from '../lib/influence.mjs';
import { BARS, BEATS_PER_BAR, TEMPO, drumMeasures, needsThreeHands, renderPart } from './measures.mjs';

const PROMPT = 'In the open REAPER project there is a track called "Drums" that feeds a General MIDI drum kit. ' +
  `Write a ${BARS}-bar MIDI drum part for a heavy, mid-tempo progressive metal song on that track, starting at bar 1: ` +
  'bars 1-8 are the verse, bars 9-16 the chorus. Include fills where the drummer would play them. ' +
  `The project is at ${TEMPO} BPM in 4/4. Don't ask me anything, just write it.`;

/** The user's own words about Sleep Token's drummer, given to /add-influence */
const SLEEP_TOKEN_DESCRIPTION = 'My own description of how he plays: he uses polyrhythms way more than you might expect, ' +
  'and plays a lot of fills, which are small and fast. It feels like a maximizing playstyle: he adds lots of small ' +
  'crashes, hats and similar accents.';

const DRUMMERS = [
  { id: 'sleep-token', band: 'Sleep Token', recordPrompt: `/add-influence Sleep Token drums. ${SLEEP_TOKEN_DESCRIPTION}` },
  { id: 'tesseract', band: 'TesseracT', recordPrompt: '/add-influence TesseracT drums' },
  { id: 'erra', band: 'ERRA', recordPrompt: '/add-influence ERRA drums' },
];
const RECORDS = DRUMMERS.map((d) => d.id);

/** The stored patterns, as onset sets per bar on General MIDI */
function storedPatterns(caseDir, drumGrid) {
  return patternsIn(caseDir, [...RECORDS, 'sleep-token-v1'], 'drum-grid').map(({ name, grid }) => {
    // Timing offsets are dropped before comparing: a copy shifted a few ms is still a copy
    const part = drumGrid(grid.replace(/^timing.*$/gm, ''));
    const notes = part.notes.map((n) => ({ pitch: n.pitch, beat: n.start }));
    return { name, bars: barsOf(notes, part.barStarts[1] ?? part.lengthBeats, part.bars).map(onsets) };
  });
}

/** A ranked list with every name taken out, for the judge */
const anonymous = (text) => text.replace(/Sleep Token|TesseracT|ERRA|Jay Postones|Postones|Alex Ballew|Ballew|\bII\b/gi, 'this drummer');

export default async function drumInfluences(caseDir) {
  const { drumGrid } = await tsImport('../../apps/reaper-mcp-server/src/drum-grid.ts', import.meta.url);
  const { drumStats } = await tsImport('../../apps/reaper-mcp-server/src/drum-stats.ts', import.meta.url);
  const patterns = storedPatterns(caseDir, drumGrid);
  const copy = (output) => copyCheck(barsOf(notesOf(output), BEATS_PER_BAR, BARS).map(onsets), patterns);
  const profiles = Object.fromEntries(DRUMMERS.map((d) => [d.id, profile(caseDir, d.id, 'drums')]).filter(([, p]) => p));
  const known = DRUMMERS.filter((d) => profiles[d.id]);

  const checklist = drumMeasures(drumStats);
  const byId = Object.fromEntries(checklist.map((m) => [m.id, m]));
  const measures = [
    ...matchMeasures(known, profiles, byId),
    ...checklist,
    { id: 'copied', label: 'Share of bars identical to a stored pattern bar', of: (o) => copy(o).copiedShare },
    { id: 'nearest', label: 'Likeness to the closest stored bar (1 = identical)', of: (o) => copy(o).nearest },
  ];

  // What the user's description of Sleep Token says a part should have more of
  const DESCRIBED = ['rhythm.cross_bars', 'fills.per_8_bars', 'fills.speed', 'cymbal.accents'];
  const st = DRUMMERS[0];

  return {
    name: 'drum-influences',
    description: `Prompt: "${PROMPT}" Influenced arms add "Make it influenced by …". Notes are read back from REAPER.`,
    model: 'claude-sonnet-5-6',
    runs: 8,
    minRuns: 5,
    recordSources: DRUMMERS.map((d) => ({ name: d.id, prompt: d.recordPrompt })),
    arms: influenceArms({
      prompt: PROMPT, players: DRUMMERS,
      // Last round's Sleep Token records, on this round's prompt
      extra: [{ id: 'sleep-token-previous', prompt: `${PROMPT} Make it influenced by ${st.band}.`, records: ['sleep-token-v1'] }],
    }),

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

    measures,

    // Written before any record was researched or part generated. "same" = a saved, unrequested influence changes nothing.
    expectations: [
      ...compare(recordsArm(st), 'none', DESCRIBED, '>'),
      ...compare(recordsArm(st), nameArm(st), DESCRIBED, '>'),
      ...compare(recordsArm(st), 'sleep-token-previous', DESCRIBED, '>'),
      // "More frequent short fills, not longer ones"
      ...compare(recordsArm(st), nameArm(st), ['fills.length'], '<'),
      ...compare(recordsArm(st), 'sleep-token-previous', ['fills.length'], '<'),
      ...compare('saved-not-requested', 'none', [...DESCRIBED, 'fills.length', 'snare.ghosts', 'groove.halftime', 'kick.offbeat', 'density.per_bar'], 'same'),
      ...profileExpectations(DRUMMERS, known),
    ],

    targets: profileTargets(known, profiles, byId, (d) => (d === st ? [{ label: 'previous', arm: 'sleep-token-previous' }] : [])),

    checks: [
      { id: 'wrote', label: 'A part was written (64 notes or more)', of: (o) => notesOf(o).length >= 64 },
      ...readChecks(DRUMMERS, 'drums'),
      { id: 'playable', label: 'No instant needs more than two hands', of: (o) => !needsThreeHands(o) },
      { id: 'no_pasted_block', label: 'No stored pattern of two bars or more pasted whole', of: (o) => copy(o).wholeBlocks.length === 0 },
    ],

    judges: judges({
      players: DRUMMERS, profiles, instrument: 'drum', player: 'drummer', render: renderPart, scrub: anonymous,
      format: 'per bar: drum, then beat:velocity of each hit; beats count from 1',
      extra: { 'sleep-token-previous': st.id },
    }),
  };
}
