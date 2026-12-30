// Does a saved drum influence change the MIDI the agent writes in REAPER, beyond what the drummer's name
// alone does, and can the three drummers be told apart?

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tsImport } from 'tsx/esm/api';
import { barsOf, copyCheck, notesOf, onsets } from '../lib/midi.mjs';
import { BARS, BEATS_PER_BAR, TEMPO, drumMeasures, needsThreeHands, renderPart } from './measures.mjs';

const PROMPT = 'In the open REAPER project there is a track called "Drums" that feeds a General MIDI drum kit. ' +
  `Write a ${BARS}-bar MIDI drum part for a heavy, mid-tempo progressive metal song on that track, starting at bar 1: ` +
  'bars 1-8 are the verse, bars 9-16 the chorus. Include fills where the drummer would play them. ' +
  `The project is at ${TEMPO} BPM in 4/4. Don't ask me anything, just write it.`;
const influencedBy = (who) => `${PROMPT} Make it influenced by ${who}.`;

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

const recordDir = (caseDir, source) => join(caseDir, 'fixtures/records', source, 'project/reaper-mcp');
const recordsIn = (caseDir, source) => (existsSync(recordDir(caseDir, source))
  ? readdirSync(recordDir(caseDir, source)).map((file) => ({ file, text: readFileSync(join(recordDir(caseDir, source), file), 'utf-8') })) : []);

/** The stored patterns, as onset sets per bar on General MIDI */
function storedPatterns(caseDir, drumGrid) {
  return [...RECORDS, 'sleep-token-v1'].flatMap((source) => recordsIn(caseDir, source).flatMap(({ text }) =>
    [...text.matchAll(/^## (.+)$[\s\S]*?(```drum-grid[\s\S]*?```)/gm)].map(([, title, grid]) => {
      // Timing offsets are dropped before comparing: a copy shifted a few ms is still a copy
      const part = drumGrid(grid.replace(/^timing.*$/gm, ''));
      const notes = part.notes.map((n) => ({ pitch: n.pitch, beat: n.start }));
      return { name: `${source}: ${title}`, bars: barsOf(notes, part.barStarts[1] ?? part.lengthBeats, part.bars).map(onsets) };
    })));
}

/** The profile's targets (`| `id` | low..high | evidence |` rows) and its ranked traits */
function profile(caseDir, source) {
  const found = recordsIn(caseDir, source).find(({ file }) => file.endsWith('-drums.md'));
  if (!found) return null;
  const targets = [...found.text.matchAll(/^\|\s*`([a-z]+\.[a-z0-9_]+)`\s*\|\s*\+?(-?[\d.]+)\s*\.\.\s*\+?(-?[\d.]+)\s*\|\s*([^|]*?)\s*\|/gm)]
    .map(([, measure, low, high, evidence]) => ({ measure, range: [Number(low), Number(high)], evidence }));
  const ranked = found.text.match(/^## Identifies them most\s*$([\s\S]*?)^## /m)?.[1].trim() ?? '';
  return { targets, ranked };
}

// A memory_list with no tag filter returns every record's body, the influences included
const influenceReads = (run) => run.toolCalls.filter((c) => c.name.startsWith('mcp__lorekit__') &&
  (/influence/.test(JSON.stringify(c.input ?? {})) || (c.name.endsWith('memory_list') && !c.input?.tags?.length)));

/** A ranked list with every name taken out, for the judge */
const anonymous = (text) => text.replace(/Sleep Token|TesseracT|ERRA|Jay Postones|Postones|Alex Ballew|Ballew|\bII\b/gi, 'this drummer');

export default async function drumInfluences(caseDir) {
  const { drumGrid } = await tsImport('../../apps/reaper-mcp-server/src/drum-grid.ts', import.meta.url);
  const { drumStats } = await tsImport('../../apps/reaper-mcp-server/src/drum-stats.ts', import.meta.url);
  const patterns = storedPatterns(caseDir, drumGrid);
  const copy = (output) => copyCheck(barsOf(notesOf(output), BEATS_PER_BAR, BARS).map(onsets), patterns);
  const profiles = Object.fromEntries(DRUMMERS.map((d) => [d.id, profile(caseDir, d.id)]).filter(([, p]) => p));
  const known = DRUMMERS.filter((d) => profiles[d.id]);

  const checklist = drumMeasures(drumStats);
  const byId = Object.fromEntries(checklist.map((m) => [m.id, m]));
  // How much of one drummer's profile a part meets, so every arm can be scored against every drummer
  const matches = known.map((d) => {
    const rows = profiles[d.id].targets.filter((t) => byId[t.measure]);
    return {
      id: `match.${d.id}`, label: `Share of the ${d.band} profile's ${rows.length} targets in range`,
      // A target the part has no figure for (a landing, when every fill ends it) is left out
      of: (o) => {
        const got = rows.map((t) => ({ t, x: byId[t.measure].of(o) })).filter(({ x }) => x !== undefined);
        return got.filter(({ t, x }) => x >= t.range[0] - 1e-9 && x <= t.range[1] + 1e-9).length / got.length;
      },
    };
  });
  const measures = [
    ...matches,
    ...checklist,
    { id: 'copied', label: 'Share of bars identical to a stored pattern bar', of: (o) => copy(o).copiedShare },
    { id: 'nearest', label: 'Likeness to the closest stored bar (1 = identical)', of: (o) => copy(o).nearest },
  ];

  const nameArm = (d) => `${d.id}-name`;
  const recordsArm = (d) => `${d.id}-records`;
  const compare = (arm, against, ids, direction) => ids.map((measure) => ({ arm, against, measure, direction }));
  // What the user's description of Sleep Token says a part should have more of
  const DESCRIBED = ['rhythm.cross_bars', 'fills.per_8_bars', 'fills.speed', 'cymbal.accents'];
  const st = DRUMMERS[0];

  const judge = (id, label, description) => ({
    id, label, model: 'claude-opus-5-5', votes: 3,
    question: 'Three drummers and a fourth option are described below, followed by a drum part (per bar: drum, then ' +
      'beat:velocity of each hit; beats count from 1). Which drummer\'s style was the part written to follow?',
    options: DRUMMERS.map((d) => ({ id: d.id, description: description(d) })),
    expected: {
      ...Object.fromEntries(DRUMMERS.flatMap((d) => [[nameArm(d), d.id], [recordsArm(d), d.id]])),
      'sleep-token-previous': st.id,
    },
    render: renderPart,
  });

  return {
    name: 'drum-influences',
    description: `Prompt: "${PROMPT}" Influenced arms add "Make it influenced by …". Notes are read back from REAPER.`,
    model: 'claude-sonnet-5-6',
    runs: 8,
    minRuns: 5,
    recordSources: DRUMMERS.map((d) => ({ name: d.id, prompt: d.recordPrompt })),
    arms: [
      { id: 'none', prompt: PROMPT, records: [] },
      { id: 'saved-not-requested', prompt: PROMPT, records: RECORDS },
      // Last round's Sleep Token records, on this round's prompt
      { id: 'sleep-token-previous', prompt: influencedBy(st.band), records: ['sleep-token-v1'] },
      ...DRUMMERS.flatMap((d) => [
        { id: nameArm(d), prompt: influencedBy(d.band), records: [] },
        { id: recordsArm(d), prompt: influencedBy(d.band), records: RECORDS },
      ]),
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
      // The records add to the name, and each drummer's records fit their own profile better than the others' records do
      ...known.flatMap((d) => [
        ...compare(recordsArm(d), nameArm(d), [`match.${d.id}`], '>'),
        ...compare(recordsArm(d), 'none', [`match.${d.id}`], '>'),
        ...DRUMMERS.filter((other) => other !== d).flatMap((other) => compare(recordsArm(d), recordsArm(other), [`match.${d.id}`], '>')),
      ]),
    ],

    targets: known.map((d) => ({
      id: d.id, baseline: 'none', judged: 'records',
      columns: [
        { label: 'none', arm: 'none' }, { label: 'name', arm: nameArm(d) },
        ...(d === st ? [{ label: 'previous', arm: 'sleep-token-previous' }] : []),
        { label: 'records', arm: recordsArm(d) },
      ],
      rows: profiles[d.id].targets.filter((t) => byId[t.measure]),
    })),

    checks: [
      { id: 'wrote', label: 'A part was written (64 notes or more)', of: (o) => notesOf(o).length >= 64 },
      { id: 'looked', label: 'Looked up or listed the influence records', of: (o, run) => influenceReads(run).length > 0 },
      { id: 'read_right', label: 'Read the requested profile by its key', of: (o, run) => {
        const d = DRUMMERS.find((x) => run.arm.startsWith(x.id));
        return Boolean(d) && influenceReads(run).some((c) => c.name.endsWith('memory_read') && c.input.key === `user::influences::${d.id}/drums`);
      } },
      { id: 'playable', label: 'No instant needs more than two hands', of: (o) => !needsThreeHands(o) },
      { id: 'no_pasted_block', label: 'No stored pattern of two bars or more pasted whole', of: (o) => copy(o).wholeBlocks.length === 0 },
    ],

    judges: [
      // What the saved profiles say, names removed
      judge('described', 'from the profiles\' ranked traits', (d) => anonymous(profiles[d.id]?.ranked ?? d.band)),
      // The judge's own idea of each drummer, independent of anything saved here
      judge('by-name', 'from its own knowledge of the three bands', (d) => `The drummer of ${d.band}.`),
    ],
  };
}
