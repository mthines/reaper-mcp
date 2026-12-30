#!/usr/bin/env node
// Shared contribution validator/publisher. PR files are data, never executable code.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout } from 'node:timers/promises';
import { MAX_VALUE_CHARS, parseContribution } from '../apps/bridge-ui/src/features/plugins/plugin-contributions.mjs';
import { mergeRecord } from './plugin-record-merge.mjs';

const ORG_ID = 'a603ffd4-514b-4834-b1a6-e18b5cac6d4d';
const here = dirname(fileURLToPath(import.meta.url));
const knowledge = readFileSync(join(here, '../apps/reaper-mcp-server/src/tools/knowledge.ts'), 'utf8');
const READ_TOKEN = knowledge.match(/BUILTIN_LOREKIT_TOKEN = '(lk_ro_[A-Za-z0-9]+)'/)?.[1];
const MCP_URL = process.env.LOREKIT_MCP_URL || knowledge.match(/LOREKIT_DEFAULT_URL = '(https:\/\/[^']+)'/)?.[1];
if (!READ_TOKEN || !MCP_URL) throw new Error('Could not read the LoreKit token/URL from tools/knowledge.ts');

const INFLUENCE_PREFIX = 'influences::';
const INFLUENCE_FLAG = 'influence-styles';

/**
 * Influence records are a preview: taken once the `influence-styles` flag ships on, or when the
 * maintainer forces it for a run with REAPER_MCP_FLAGS.
 */
function influencesEnabled(env) {
  const manifest = JSON.parse(readFileSync(join(here, '../libs/feature-flags/generated/flags.manifest.json'), 'utf8'));
  let forced;
  try {
    forced = JSON.parse(env.REAPER_MCP_FLAGS ?? '{}')[INFLUENCE_FLAG];
  } catch {
    forced = undefined;
  }
  return (forced ?? manifest.flags.find((f) => f.key === INFLUENCE_FLAG)?.defaultVariant) === 'on';
}

export function readContributions(files, source, env = process.env) {
  if (!files.length) throw new Error('No contribution files in this PR.');
  const influences = influencesEnabled(env);
  const records = [];
  for (const file of files) {
    const parsed = parseContribution(readFileSync(file, 'utf8'), { influences });
    if (parsed.errors.length) throw new Error(`${file}: ${parsed.errors.join('; ')}`);
    records.push(...parsed.records);
  }
  const keys = new Set();
  for (const record of records) {
    if (keys.has(record.key)) throw new Error(`Duplicate contribution: ${record.key}`);
    keys.add(record.key);
    if (source) {
      const credit = `\n\n## Contribution provenance\n\nContributed by [@${source.author}](${source.authorUrl}) in [${source.repo}#${source.pr}](https://github.com/${source.repo}/pull/${source.pr}).\nOriginal contribution: [${source.originalCommit.slice(0, 7)}](https://github.com/${source.originalRepo}/commit/${source.originalCommit}).`;
      // A contributor may already have included the same credit when splitting a large PR.
      if (!record.value.endsWith(credit)) record.value += credit;
      if (record.value.length > MAX_VALUE_CHARS) throw new Error(`${record.key}: credit exceeds ${MAX_VALUE_CHARS} characters`);
      record.contributor = source.author;
      record.tags = [...new Set([...record.tags, `contributor::${source.author}`])];
      Object.assign(record, {
        origin_repo: source.repo, origin_pr: source.pr, origin_commit: source.head,
        attributes: { 'contribution.author': source.author, 'contribution.author.url': source.authorUrl, 'contribution.original.commit': source.originalCommit },
      });
    }
  }
  return records;
}

export const SCOPE = 'project::reaper-mcp';
export const ORG = 'reaper-mcp';

const sameTags = (a = [], b = []) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const ORIGIN_FIELDS = ['origin_repo', 'origin_pr', 'origin_commit'];
const matches = (prior, want) =>
  Boolean(prior) && prior.value === want.value && sameTags(prior.tags, want.tags) && ORIGIN_FIELDS.every((f) => want[f] === undefined || prior[f] === want[f]);
/** Read-back of one record this run wrote: its list entry, then (the list carries no attributes) one read for the attributes. */
export async function readBackOk(lore, prior, want) {
  if (!matches(prior, want)) return false;
  if (!want.attributes) return true;
  const details = await lore.read(want.key);
  return details?.id === prior.id && Object.entries(want.attributes).every(([k, v]) => details.attributes?.[k] === v);
}
const contributors = (tags) => tags.filter((t) => t.startsWith('contributor::')).map((t) => t.slice('contributor::'.length));

/** LoreKit over HTTP: `rpc` for tool calls, `list` for one scope's built-in records, `read` for one record in full. */
export function createLoreKit({ fetchFn = fetch } = {}) {
  const rpc = async (name, args, auth = READ_TOKEN) => {
    const res = await fetchFn(MCP_URL, {
      method: 'POST', signal: AbortSignal.timeout(30000),
      headers: { Authorization: `Bearer ${auth}`, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
    });
    if (!res.ok) {
      const error = new Error(`LoreKit HTTP ${res.status}`);
      error.retryAfter = res.status === 429 ? Math.min(60000, Math.max(2000, Number(res.headers.get('Retry-After')) * 1000 || 5000)) : undefined;
      throw error;
    }
    const body = await res.json();
    if (body.error || body.result?.isError) throw new Error(body.error?.message ?? body.result.content?.[0]?.text ?? 'LoreKit refused the request');
    return body.result?.structuredContent ?? JSON.parse(body.result?.content?.[0]?.text ?? 'null');
  };
  const list = async (prefix = 'plugins::') => {
    const found = new Map();
    let cursor;
    do {
      const q = new URLSearchParams({ scope: SCOPE, key_prefix: prefix, tags: 'layer::built-in', limit: '100' });
      if (cursor) q.set('cursor', cursor);
      const res = await fetchFn(`${MCP_URL.replace(/\/mcp$/, '')}/memories?${q}`, { signal: AbortSignal.timeout(30000), headers: { Authorization: `Bearer ${READ_TOKEN}`, 'X-LoreKit-Client': 'api' } });
      if (!res.ok) throw new Error(`LoreKit HTTP ${res.status} reading built-in records`);
      const page = await res.json();
      for (const entry of page.entries ?? []) {
        // A differently scoped row must never make a builtin look safely published.
        if (entry.org_id === ORG_ID && entry.scope === SCOPE) found.set(entry.key, entry);
      }
      if (page.hasMore && (!page.nextCursor || page.nextCursor === cursor)) throw new Error('LoreKit pagination did not advance');
      cursor = page.hasMore ? page.nextCursor : undefined;
    } while (cursor);
    return found;
  };
  const read = (key) => rpc('memory.read', { scope: SCOPE, key });
  return { rpc, list, read };
}

/**
 * Write one record and reconcile an unclear outcome by reading it back: `ok`, or `stale` when the
 * stored version moved past `expected_version` (never overwritten, never retried).
 */
export async function writeRecord(lore, args, want, { token, wait = setTimeout, beforeWrite = async () => {} }) {
  for (let attempt = 0; ; attempt++) {
    await beforeWrite();
    try {
      await lore.rpc('memory.write', { ...args, scope: SCOPE, org: ORG, trigger: 'manual', source_agent: 'plugin-contributions' }, token);
      return 'ok';
    } catch (error) {
      // The write may have succeeded without a reply. Read before any bounded retry.
      const prior = (await lore.list(args.key)).get(args.key);
      if (matches(prior, want)) return 'ok';
      if (args.expected_version > 0 && prior && ((prior.version !== undefined && prior.version !== args.expected_version) || /version/i.test(error.message))) return 'stale';
      if ((args.expected_version === 0 && prior) || !error.retryAfter || attempt >= 2) throw error;
      await wait(error.retryAfter);
    }
  }
}

export async function publishContributions(records, { publish = false, token = process.env.LOREKIT_PUBLISH_TOKEN, fetchFn = fetch, wait = setTimeout, beforeWrite = async () => {}, conflictsFile } = {}) {
  if (publish && !token?.startsWith('lk_rw_')) throw new Error('--publish needs LOREKIT_PUBLISH_TOKEN (an lk_rw_ token)');
  const lore = createLoreKit({ fetchFn });
  const existing = await lore.list();
  if (records.some((r) => r.key.startsWith(INFLUENCE_PREFIX))) for (const [key, entry] of await lore.list(INFLUENCE_PREFIX)) existing.set(key, entry);
  const created = [];
  const merges = [];
  const conflicts = [];
  let unchanged = 0;
  const stale = [];
  for (const record of records) {
    const prior = existing.get(record.key);
    if (!prior) {
      created.push(record);
      continue;
    }
    if (prior.expires_at != null) throw new Error(`${record.key} has an expiry in the built-in layer; remove it before publishing`);
    // Everything merged comes from the listed copy (memory.read returns no tags or origin fields). The read only
    // proves nothing moved since the list: a changed record is left for a rerun, never merged from a stale copy.
    const merged = mergeRecord({ value: prior.value, tags: prior.tags }, record);
    if (merged.status === 'identical') {
      unchanged++;
      continue;
    }
    const details = await lore.read(record.key);
    if (details?.id !== prior.id || !Number.isInteger(prior.version) || !Number.isInteger(details.version)) throw new Error(`${record.key}: could not read its stored version`);
    if (details.version !== prior.version || details.value !== prior.value) {
      stale.push(record.key);
      continue;
    }
    const version = prior.version;
    if (merged.value.length > MAX_VALUE_CHARS) throw new Error(`${record.key}: the merged record would be over ${MAX_VALUE_CHARS} characters; shorten the contribution`);
    const attributes = { ...details.attributes, 'contribution.contributors': contributors(merged.tags).join(',') };
    if (record.origin_pr) attributes['contribution.merged_from'] = [...new Set([...String(details.attributes?.['contribution.merged_from'] ?? '').split(',').filter(Boolean), `${record.origin_repo}#${record.origin_pr}`])].join(',');
    if (merged.status === 'merged') merges.push({ key: record.key, value: merged.value, tags: merged.tags, attributes, expected_version: version, origin_repo: prior.origin_repo, origin_pr: prior.origin_pr, origin_commit: prior.origin_commit });
    else conflicts.push({
      key: record.key, version, attributes, storedOrigin: { origin_repo: prior.origin_repo, origin_pr: prior.origin_pr, origin_commit: prior.origin_commit }, contributor: record.contributor,
      origin: { repo: record.origin_repo, pr: record.origin_pr, commit: record.origin_commit },
      existing: { value: prior.value, tags: prior.tags }, incoming: { value: record.value, tags: record.tags },
      base: { value: merged.value, tags: merged.tags }, conflicts: merged.conflicts,
    });
  }
  const result = { new: created.length, merged: merges.length, unchanged, conflicts: conflicts.length, stale, published: 0 };
  if (conflicts.length && conflictsFile) writeFileSync(conflictsFile, `${JSON.stringify(conflicts, null, 2)}\n`);
  if (!publish) return result;
  const writes = [
    ...created.map((r) => ({ args: { ...r, expected_version: 0 }, want: r })),
    ...merges.map((m) => ({ args: m, want: m })),
  ];
  const done = [];
  for (const { args, want } of writes) {
    if (await writeRecord(lore, args, want, { token, wait, beforeWrite }) === 'stale') result.stale.push(args.key);
    else done.push(want);
  }
  const stored = done.length ? await lore.list() : new Map();
  if (done.some((w) => w.key.startsWith(INFLUENCE_PREFIX))) for (const [key, entry] of await lore.list(INFLUENCE_PREFIX)) stored.set(key, entry);
  for (const want of done) {
    const prior = stored.get(want.key);
    const ok = await readBackOk(lore, prior, want);
    if (!ok) throw new Error(`Read-back verification failed: ${want.key}. Stop and validate again before resuming.`);
    result.published++;
  }
  return result;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const publish = args.includes('--publish');
  const at = args.indexOf('--summary');
  const summary = at < 0 ? undefined : args[at + 1];
  const cat = args.indexOf('--conflicts-out');
  const conflictsFile = cat < 0 ? undefined : args[cat + 1];
  const files = args.filter((arg, i) => !arg.startsWith('--') && (at < 0 || i !== at + 1) && (cat < 0 || i !== cat + 1));
  let out;
  try {
    const records = readContributions(files);
    for (const record of records) {
      if (process.env.GITHUB_REPOSITORY) record.origin_repo = process.env.GITHUB_REPOSITORY;
      if (Number(process.env.PR_NUMBER)) record.origin_pr = Number(process.env.PR_NUMBER);
    }
    const result = await publishContributions(records, { publish, conflictsFile });
    out = `${publish ? 'Published and verified' : 'Validation only'}: ${result.new} new, ${result.merged} merged, ${result.unchanged} unchanged, ${result.conflicts} conflicts, ${result.stale.length} stale, ${result.published} published.\n`;
    if (result.conflicts || result.stale.length) process.exitCode = 3;
  } catch (error) {
    out = `Contribution check failed: ${error.message}\n`;
    process.exitCode = 1;
  }
  process.stdout.write(out);
  if (summary) appendFileSync(summary, out);
}
