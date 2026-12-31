// Do the saved pop records add to what the word "pop" gets on its own? A verse and a chorus with five parts,
// from a prompt that names no tempo, groove or form beyond that.

import { tsImport } from 'tsx/esm/api';
import { influenceReads, compare, matchMeasures, recordsArm, nameArm } from '../lib/influence.mjs';
import { notesOf } from '../lib/midi.mjs';
import { clearProject, readMidi } from '../lib/project.mjs';
import { drumMeasures } from '../drum-influences/measures.mjs';
import { pop, renderPop, BARS } from './measures.mjs';

/** Outside every range the records give, so a run that keeps it shows */
const START_BPM = 90;
const TRACKS = ['Drums', 'Bass', 'Guitar', 'Keys', 'Lead'];
const PROMPT = 'In the open REAPER project are five empty tracks: "Drums" (a General MIDI kit), "Bass" (bass guitar ' +
  'or synth bass), "Guitar" (electric guitar), "Keys" (synth) and "Lead" (lead synth). The project is at ' +
  `${START_BPM} BPM; change the tempo if you want. Write a ${BARS}-bar passage, 8 bars of verse and then 8 bars of ` +
  'chorus, starting at bar 1. A part may rest where you like. Don\'t ask me anything, just write it.';

const STYLE = { id: 'pop', band: 'pop' };

/**
 * From the records, fixed before any run. The drum numbers are the records' own (all guessed); the rest turns
 * their composition moves into something countable.
 */
const TARGETS = [
  { measure: 'tempo.pop', range: [1, 1], evidence: 'researched (100..124 or 145..172)' },
  { measure: 'groove.backbeat', range: [0.8, 1], evidence: 'researched (number guessed)' },
  { measure: 'groove.halftime', range: [0, 0.1], evidence: 'researched (number guessed)' },
  { measure: 'kick.per_bar', range: [2, 5], evidence: 'researched (number guessed)' },
  { measure: 'fills.per_8_bars', range: [0, 1], evidence: 'guessed' },
  { measure: 'bass.repeat', range: [0.5, 1], evidence: 'researched (the bass is a repeating hook; number guessed)' },
  { measure: 'loop.same', range: [0.75, 1], evidence: 'researched (one loop for the whole song)' },
  { measure: 'verse.bare', range: [0, 0.7], evidence: 'researched (verse is bass, drums, voice; number guessed)' },
  { measure: 'gap.before_chorus', range: [1, 1], evidence: 'researched (drop out before the chorus)' },
];

const UNITS = {
  'tempo.pop': '1 when the tempo is in 100..124 or 145..172',
  'kick.floor': 'share of bars with the kick on all four beats',
  'snare.two_four': 'share of bars with snare or clap on 2 and 4',
  'clap.two_four': 'share of bars with a clap on 2 and 4',
  'bass.octaves': 'octave jumps in the bass per 8 bars',
  'bass.repeat': 'share of bass bars that repeat a rhythm already used',
  'loop.same': 'share of chorus bars starting on the same bass note as the verse bar',
  'verse.bare': 'guitar, keys and lead hits in the verse against the chorus',
  'gap.before_chorus': '1 when the kick drops out, or bass, guitar, keys and lead are all silent, on beat 4 of bar 8',
};

export default async function popInfluences() {
  const { drumStats } = await tsImport('../../apps/reaper-mcp-server/src/drum-stats.ts', import.meta.url);
  const drumsOnly = (o) => ({ ...o, tracks: o.tracks.filter((t) => t.name === 'Drums') });
  const measures = [
    ...Object.entries(UNITS).map(([id, unit]) => ({ id, label: `\`${id}\` (${unit})`, of: (o) => pop(o)[id] })),
    ...drumMeasures(drumStats).filter((m) => TARGETS.some((t) => t.measure === m.id))
      .map((m) => ({ ...m, of: (o) => m.of(drumsOnly(o)) })),
  ];
  const byId = Object.fromEntries(measures.map((m) => [m.id, m]));
  measures.push(...matchMeasures([STYLE], { [STYLE.id]: { targets: TARGETS } }, byId));
  const name = nameArm(STYLE);
  const records = recordsArm(STYLE);
  const influenced = `${PROMPT} Make it influenced by pop.`;

  return {
    name: 'pop-influences',
    description: `Prompt: "${PROMPT}" Influenced arms add "Make it influenced by pop." Notes are read back from REAPER.`,
    model: 'claude-sonnet-5-6',
    timeoutMs: 1_500_000,
    runs: 4,
    minRuns: 4,
    arms: [
      { id: 'none', prompt: PROMPT, records: [] },
      // The word alone: once published, the built-in pop records would be readable here too
      { id: name, prompt: influenced, records: [],
        disallowedTools: ['mcp__reaper__get_builtin_knowledge', 'mcp__reaper__list_builtin_knowledge'] },
      { id: records, prompt: influenced, records: ['pop'] },
    ],

    async setup(reaper) {
      await clearProject(reaper, START_BPM);
      for (const track of TRACKS) await reaper.call('add_track', { name: track });
    },

    collect: readMidi,

    measures,

    expectations: [
      ...compare(records, 'none', ['match.pop', 'gap.before_chorus'], '>'),
      ...compare(records, name, ['match.pop', 'gap.before_chorus'], '>'),
      ...compare(records, name, ['verse.bare'], '<'),
    ],

    targets: [{
      id: STYLE.id, baseline: 'none', judged: 'records',
      columns: [{ label: 'none', arm: 'none' }, { label: 'name', arm: name }, { label: 'records', arm: records }],
      rows: TARGETS,
    }],

    // Does the part sound like this side of pop, or another one?
    judges: [{
      id: 'direction', label: 'which pop direction', model: 'claude-opus-5-5', votes: 3,
      question: 'Three kinds of pop are described below, followed by a 16-bar passage written as notes. Which kind was ' +
        'it written to follow?',
      options: [
        { id: 'retro', description: 'Retro disco and synth dance-pop: a club beat with snare or clap on 2 and 4, a bass line that is a hook of its own (octave disco figures or a driving synth pulse), one short chord loop for verse and chorus, a bare verse, a drop-out just before the chorus, a short repeating synth hook.' },
        { id: 'ballad', description: 'Piano or acoustic ballad pop: slow to mid tempo, chords carried by piano or guitar, soft or late drums, long sung-style lines, a big lift in the chorus.' },
        { id: 'trap', description: 'Trap-leaning pop: half-time snare on 3, rattling hi-hat rolls, sliding 808 bass, sparse dark chords, a looped melodic figure.' },
      ],
      expected: { none: 'retro', [name]: 'retro', [records]: 'retro' },
      render: renderPop,
    }],

    checks: [
      { id: 'wrote', label: 'Drums, bass and at least two other parts were written', of: (o) => {
        const has = (t) => notesOf({ ...o, tracks: o.tracks.filter((x) => x.name === t) }).length >= 4;
        return has('Drums') && has('Bass') && ['Guitar', 'Keys', 'Lead'].filter(has).length >= 2;
      } },
      { id: 'read_composition', label: 'Read the composition record', of: (o, run) => influenceReads(run)
        .some((c) => c.name.endsWith('memory_read') && c.input.key === 'user::influences::pop/composition') },
    ],
  };
}
