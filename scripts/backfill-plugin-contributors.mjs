#!/usr/bin/env node
// Tag every built-in plugin record with the GitHub logins its provenance section credits
// (`contributor::<login>`), so a list call alone says who taught the mixer what. The text
// "Contributed by [@login](…)" is the source; nothing is guessed. Dry run unless --publish.
//
//   node scripts/backfill-plugin-contributors.mjs             # counts, no writes
//   LOREKIT_PUBLISH_TOKEN=lk_rw_… node scripts/backfill-plugin-contributors.mjs --publish
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout } from 'node:timers/promises';
import { createLoreKit, readBackOk, writeRecord } from './publish-plugin-contributions.mjs';

const CREDIT = /Contributed by \[@([A-Za-z0-9][A-Za-z0-9-]{0,38})\]\(https:\/\/github\.com\/[A-Za-z0-9-]+\)/g;

/** The logins a record's provenance section credits, in order, once each. */
export function creditedLogins(value) {
  const section = value.split(/\n(?=## )/).find((s) => s.startsWith('## Contribution provenance')) ?? '';
  return [...new Set([...section.matchAll(CREDIT)].map((m) => m[1]))];
}

export async function backfillContributors({ publish = false, token = process.env.LOREKIT_PUBLISH_TOKEN, fetchFn = fetch, wait = setTimeout, beforeWrite = async () => {} } = {}) {
  if (publish && !token?.startsWith('lk_rw_')) throw new Error('--publish needs LOREKIT_PUBLISH_TOKEN (an lk_rw_ token)');
  const lore = createLoreKit({ fetchFn });
  const existing = await lore.list();
  const todo = [];
  const result = { total: existing.size, tagged: 0, alreadyTagged: 0, noCredit: 0, stale: [], published: 0 };
  for (const entry of existing.values()) {
    const logins = creditedLogins(entry.value);
    const missing = logins.filter((l) => !entry.tags.includes(`contributor::${l}`));
    if (!logins.length) result.noCredit++;
    else if (!missing.length) result.alreadyTagged++;
    else todo.push({ entry, missing });
  }
  result.tagged = todo.length;
  if (!publish) return result;
  const done = [];
  for (const { entry } of todo) {
    const details = await lore.read(entry.key);
    if (!Number.isInteger(details?.version)) throw new Error(`${entry.key}: could not read its stored version`);
    // The text we write and the version we write against must come from the same read: an edit since the list is kept, never reverted.
    if (typeof details.value !== 'string' || !Array.isArray(details.tags)) throw new Error(`${entry.key}: could not read its stored record`);
    const logins = creditedLogins(details.value);
    const nowMissing = logins.filter((l) => !details.tags.includes(`contributor::${l}`));
    if (!nowMissing.length) {
      result.tagged--;
      if (logins.length) result.alreadyTagged++;
      else result.noCredit++;
      continue;
    }
    const want = {
      key: entry.key, value: details.value, tags: [...details.tags, ...nowMissing.map((l) => `contributor::${l}`)], attributes: details.attributes,
      origin_repo: details.origin_repo ?? entry.origin_repo, origin_pr: details.origin_pr ?? entry.origin_pr, origin_commit: details.origin_commit ?? entry.origin_commit,
    };
    if (await writeRecord(lore, { ...want, expected_version: details.version }, want, { token, wait, beforeWrite }) === 'stale') result.stale.push(entry.key);
    else done.push(want);
  }
  const stored = done.length ? await lore.list() : new Map();
  for (const want of done) {
    if (!await readBackOk(lore, stored.get(want.key), want)) throw new Error(`Read-back verification failed: ${want.key}. Run the dry run again before resuming.`);
    result.published++;
  }
  return result;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const flags = process.argv.slice(2);
  try {
    if (flags.some((f) => f !== '--publish')) throw new Error('Usage: node scripts/backfill-plugin-contributors.mjs [--publish]');
    const result = await backfillContributors({ publish: flags.includes('--publish') });
    console.log(`${flags.includes('--publish') ? 'Backfilled and verified' : 'Dry run'}: ${JSON.stringify(result)}`);
    if (result.stale.length) process.exitCode = 3;
  } catch (error) {
    console.error(`Backfill stopped: ${error.message}`);
    process.exitCode = 1;
  }
}
