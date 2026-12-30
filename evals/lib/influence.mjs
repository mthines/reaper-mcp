// What every influence case shares: reading the fixture records, the arms, the comparisons that ask
// whether the records and not the name shape the part, and the blind judges. A case adds its instrument's
// prompt, setup, measures and checks.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const recordDir = (caseDir, source) => join(caseDir, 'fixtures/records', source, 'project/reaper-mcp');

/** The record files of one fixture source */
export const recordsIn = (caseDir, source) => (existsSync(recordDir(caseDir, source))
  ? readdirSync(recordDir(caseDir, source)).map((file) => ({ file, text: readFileSync(join(recordDir(caseDir, source), file), 'utf-8') })) : []);

/** Every stored pattern of one grid kind, with its `## name` */
export const patternsIn = (caseDir, sources, fence) => sources.flatMap((source) => recordsIn(caseDir, source).flatMap(({ text }) =>
  [...text.matchAll(new RegExp(`^## (.+)$[\\s\\S]*?(\`\`\`${fence}[\\s\\S]*?\`\`\`)`, 'gm'))]
    .map(([, title, grid]) => ({ name: `${source}: ${title}`, grid }))));

/** The profile's targets (`| `id` | low..high | evidence |` rows) and its ranked traits */
export function profile(caseDir, source, instrument) {
  const found = recordsIn(caseDir, source).find(({ file }) => file.endsWith(`-${instrument}.md`));
  if (!found) return null;
  const targets = [...found.text.matchAll(/^\|\s*`([a-z]+\.[a-z0-9_]+)`\s*\|\s*\+?(-?[\d.]+)\s*\.\.\s*\+?(-?[\d.]+)\s*\|\s*([^|]*?)\s*\|/gm)]
    .map(([, measure, low, high, evidence]) => ({ measure, range: [Number(low), Number(high)], evidence }));
  const ranked = found.text.match(/^## Identifies them most\s*$([\s\S]*?)^## /m)?.[1].trim() ?? '';
  return { targets, ranked };
}

// A memory_list with no tag filter returns every record's body, the influences included
export const influenceReads = (run) => run.toolCalls.filter((c) => c.name.startsWith('mcp__lorekit__') &&
  (/influence/.test(JSON.stringify(c.input ?? {})) || (c.name.endsWith('memory_list') && !c.input?.tags?.length)));

export const nameArm = (d) => `${d.id}-name`;
export const recordsArm = (d) => `${d.id}-records`;
export const compare = (arm, against, ids, direction) => ids.map((measure) => ({ arm, against, measure, direction }));

/** none, saved-not-requested, and each player by name alone and with the records saved */
export function influenceArms({ prompt, players, extra = [] }) {
  const influenced = (d) => `${prompt} Make it influenced by ${d.band}.`;
  return [
    { id: 'none', prompt, records: [] },
    { id: 'saved-not-requested', prompt, records: players.map((d) => d.id) },
    ...extra,
    ...players.flatMap((d) => [
      { id: nameArm(d), prompt: influenced(d), records: [] },
      { id: recordsArm(d), prompt: influenced(d), records: players.map((x) => x.id) },
    ]),
  ];
}

/** How much of one player's profile a part meets, so every arm can be scored against every player */
export const matchMeasures = (players, profiles, byId) => players.map((d) => {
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

/** The records add to the name, and each player's records fit their own profile better than the others' records do */
export const profileExpectations = (players, known) => known.flatMap((d) => [
  ...compare(recordsArm(d), nameArm(d), [`match.${d.id}`], '>'),
  ...compare(recordsArm(d), 'none', [`match.${d.id}`], '>'),
  ...players.filter((other) => other !== d).flatMap((other) => compare(recordsArm(d), recordsArm(other), [`match.${d.id}`], '>')),
]);

export const profileTargets = (known, profiles, byId, columns = () => []) => known.map((d) => ({
  id: d.id, baseline: 'none', judged: 'records',
  columns: [{ label: 'none', arm: 'none' }, { label: 'name', arm: nameArm(d) }, ...columns(d), { label: 'records', arm: recordsArm(d) }],
  rows: profiles[d.id].targets.filter((t) => byId[t.measure]),
}));

export const readChecks = (players, instrument) => [
  { id: 'looked', label: 'Looked up or listed the influence records', of: (o, run) => influenceReads(run).length > 0 },
  { id: 'read_right', label: 'Read the requested profile by its key', of: (o, run) => {
    const d = players.find((x) => run.arm.startsWith(x.id));
    return Boolean(d) && influenceReads(run).some((c) => c.name.endsWith('memory_read') && c.input.key === `user::influences::${d.id}/${instrument}`);
  } },
];

/**
 * Two judges who see the part and no arm: one from the saved profiles' ranked traits with names removed,
 * one from its own knowledge of the players.
 * @param scrub takes every name out of a ranked list
 * @param extra arms besides `-name` and `-records` with a right answer
 */
export function judges({ players, profiles, instrument, player, format, render, scrub, extra = {} }) {
  const expected = { ...Object.fromEntries(players.flatMap((d) => [[nameArm(d), d.id], [recordsArm(d), d.id]])), ...extra };
  const judge = (id, label, description) => ({
    id, label, model: 'claude-opus-5-5', votes: 3, expected, render,
    question: `Three ${player}s and a fourth option are described below, followed by a ${instrument} part (${format}). ` +
      `Which ${player}'s style was the part written to follow?`,
    options: players.map((d) => ({ id: d.id, description: description(d) })),
  });
  return [
    // What the saved profiles say, names removed
    judge('described', 'from the profiles\' ranked traits', (d) => scrub(profiles[d.id]?.ranked ?? d.band)),
    // The judge's own idea of each player, independent of anything saved here
    judge('by-name', 'from its own knowledge of the three bands', (d) => `The ${player} of ${d.band}.`),
  ];
}
