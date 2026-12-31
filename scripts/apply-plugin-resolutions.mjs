#!/usr/bin/env node
// Write an agent's decisions on the conflicts that publishing listed in conflicts.json.
// The agent only decides (resolutions.json); this script validates every decision and writes.
//
//   node scripts/apply-plugin-resolutions.mjs conflicts.json resolutions.json [--publish]
//
// resolutions.json: { "resolutions": [{ "key", "field", "decision": "keep_existing" | "take_incoming" | "merged", "text", "reason" }] }
// `field` is the conflict's own `field`; `text` is the replacement, needed (and only used) for `merged`.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout } from 'node:timers/promises';
import { MAX_VALUE_CHARS } from '../apps/bridge-ui/src/features/plugins/plugin-contributions.mjs';
import { createLoreKit, readBackOk, writeRecord } from './publish-plugin-contributions.mjs';
import { addProvenance, replaceInField } from './plugin-record-merge.mjs';

const DECISIONS = ['keep_existing', 'take_incoming', 'merged'];
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

/** The record a set of decisions produces from a conflict entry's base; throws on anything unsound. */
function resolveEntry(entry, decisions) {
  let { value } = entry.base;
  let tags = [...entry.base.tags];
  const notes = [];
  for (const conflict of entry.conflicts) {
    const d = decisions.get(conflict.field);
    if (!d) throw new Error(`${entry.key}: no decision for "${conflict.field}"`);
    const text = d.decision === 'keep_existing' ? conflict.existing : d.decision === 'take_incoming' ? conflict.incoming : d.text;
    if (conflict.field.startsWith('tag:')) {
      const prefix = conflict.field.slice(4);
      if (!text.startsWith(`${prefix}::`) || text.length > 200) throw new Error(`${entry.key}: the ${prefix} decision must be a ${prefix}:: tag`);
      tags = [...tags.filter((t) => !t.startsWith(`${prefix}::`)), text];
    } else {
      const next = replaceInField(value, conflict.field, conflict.existing, text);
      if (next === undefined) throw new Error(`${entry.key}: "${conflict.field}" cannot be located in the record`);
      value = next;
    }
    notes.push(`Merge decision for "${conflict.field}" (${d.decision}): ${d.reason}`);
  }
  value = addProvenance(value, notes);
  if (value.length > MAX_VALUE_CHARS) throw new Error(`${entry.key}: the record would be over ${MAX_VALUE_CHARS} characters`);
  // An influence pattern record (influences::<artist>/<instrument>/<type>) needs a `## ` section; a title or notes may come first
  const [start, problem] = /^influences::(?:[^/]+\/){2}/.test(entry.key) ? [/^##\s+\S/m, 'needs a "## Pattern name" section'] : [/^#\s+\S/, 'must start with a "# Title"'];
  if (!start.test(value)) throw new Error(`${entry.key}: the record ${problem}`);
  return { value, tags };
}

export async function applyResolutions(conflictsFile, resolutionsFile, { publish = false, token = process.env.LOREKIT_PUBLISH_TOKEN, fetchFn = fetch, wait = setTimeout } = {}) {
  if (publish && !token?.startsWith('lk_rw_')) throw new Error('--publish needs LOREKIT_PUBLISH_TOKEN (an lk_rw_ token)');
  const entries = readJson(conflictsFile);
  const given = readJson(resolutionsFile).resolutions;
  if (!Array.isArray(given) || !given.length) throw new Error('resolutions.json needs a non-empty "resolutions" array');
  const decisions = new Map();
  for (const d of given) {
    const entry = entries.find((e) => e.key === d?.key);
    if (!DECISIONS.includes(d?.decision)) throw new Error(`Decision must be one of ${DECISIONS.join(', ')}`);
    if (!entry?.conflicts.some((c) => c.field === d.field)) throw new Error(`No conflict "${d.field}" for ${d.key}`);
    if (typeof d.reason !== 'string' || !d.reason.trim() || d.reason.length > 300) throw new Error(`${d.key}: "${d.field}" needs a reason of 1-300 characters`);
    if (d.decision === 'merged' && (typeof d.text !== 'string' || !d.text.trim())) throw new Error(`${d.key}: "${d.field}" is merged but has no text`);
    const byField = decisions.get(d.key) ?? new Map();
    if (byField.has(d.field)) throw new Error(`${d.key}: "${d.field}" is decided twice`);
    decisions.set(d.key, byField.set(d.field, { ...d, text: d.text?.trim(), reason: d.reason.trim() }));
  }
  const lore = createLoreKit({ fetchFn });
  const resolved = [];
  for (const entry of entries.filter((e) => decisions.has(e.key))) {
    const want = resolveEntry(entry, decisions.get(entry.key));
    const stored = await lore.read(entry.key);
    if (stored?.version !== entry.version) throw new Error(`${entry.key}: stale. The stored version is ${stored?.version}, conflicts.json was made at ${entry.version}; publish again to refresh it`);
    resolved.push({ entry, want });
  }
  if (!publish) return { applied: 0, ready: resolved.length };
  const stale = [];
  const done = [];
  for (const { entry, want } of resolved) {
    const args = { key: entry.key, ...want, attributes: entry.attributes, ...entry.storedOrigin, expected_version: entry.version };
    if (await writeRecord(lore, args, { key: entry.key, ...want }, { token, wait }) === 'stale') stale.push(entry.key);
    else done.push({ key: entry.key, ...want, attributes: entry.attributes });
  }
  const stored = done.length ? await lore.list() : new Map();
  if (done.some((w) => w.key.startsWith('influences::'))) for (const [key, entry] of await lore.list('influences::')) stored.set(key, entry);
  for (const want of done) {
    if (!await readBackOk(lore, stored.get(want.key), want)) throw new Error(`Read-back verification failed: ${want.key}`);
  }
  return { applied: done.length, stale };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [conflicts, resolutions, ...flags] = process.argv.slice(2);
  try {
    if (!conflicts || !resolutions || flags.some((f) => f !== '--publish')) throw new Error('Usage: node scripts/apply-plugin-resolutions.mjs <conflicts.json> <resolutions.json> [--publish]');
    const result = await applyResolutions(conflicts, resolutions, { publish: flags.includes('--publish') });
    console.log(`${flags.includes('--publish') ? 'Applied and verified' : 'Validation only'}: ${JSON.stringify(result)}`);
    if (result.stale?.length) process.exitCode = 3;
  } catch (error) {
    console.error(`Resolutions stopped: ${error.message}`);
    process.exitCode = 1;
  }
}
