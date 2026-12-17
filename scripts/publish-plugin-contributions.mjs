#!/usr/bin/env node
// Shared contribution validator/publisher. PR files are data, never executable code.
import { appendFileSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout } from 'node:timers/promises';
import { MAX_VALUE_CHARS, parseContribution } from '../apps/bridge-ui/src/features/plugins/plugin-contributions.mjs';

const SCOPE = 'project::reaper-mcp';
const ORG = 'reaper-mcp';
const ORG_ID = 'a603ffd4-514b-4834-b1a6-e18b5cac6d4d';
const here = dirname(fileURLToPath(import.meta.url));
const knowledge = readFileSync(join(here, '../apps/reaper-mcp-server/src/tools/knowledge.ts'), 'utf8');
const READ_TOKEN = knowledge.match(/BUILTIN_LOREKIT_TOKEN = '(lk_ro_[A-Za-z0-9]+)'/)?.[1];
const MCP_URL = process.env.LOREKIT_MCP_URL || knowledge.match(/LOREKIT_DEFAULT_URL = '(https:\/\/[^']+)'/)?.[1];
if (!READ_TOKEN || !MCP_URL) throw new Error('Could not read the LoreKit token/URL from tools/knowledge.ts');

export function readContributions(files, source) {
  if (!files.length) throw new Error('No contribution files in this PR.');
  const records = [];
  for (const file of files) {
    const parsed = parseContribution(readFileSync(file, 'utf8'));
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
      Object.assign(record, {
        origin_repo: source.repo, origin_pr: source.pr, origin_commit: source.head,
        attributes: { 'contribution.author': source.author, 'contribution.author.url': source.authorUrl, 'contribution.original.commit': source.originalCommit },
      });
    }
  }
  return records;
}

export async function publishContributions(records, { publish = false, token = process.env.LOREKIT_PUBLISH_TOKEN, fetchFn = fetch, wait = setTimeout, beforeWrite = async () => {} } = {}) {
  if (publish && !token?.startsWith('lk_rw_')) throw new Error('--publish needs LOREKIT_PUBLISH_TOKEN (an lk_rw_ token)');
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
  const matches = async (prior, record) => {
    if (!prior || prior.value !== record.value || prior.expires_at != null || JSON.stringify([...prior.tags].sort()) !== JSON.stringify([...record.tags].sort())) return false;
    for (const field of ['origin_repo', 'origin_pr', 'origin_commit']) if (record[field] !== undefined && prior[field] !== record[field]) return false;
    if (record.attributes) {
      const details = await rpc('memory.read', { scope: SCOPE, key: record.key });
      if (details?.id !== prior.id) return false;
      for (const [key, value] of Object.entries(record.attributes)) if (details.attributes?.[key] !== value) return false;
    }
    return true;
  };
  const existing = await list();
  const pending = [];
  const conflicts = [];
  for (const record of records) {
    const prior = existing.get(record.key);
    if (!prior) pending.push(record);
    else if (!await matches(prior, record)) conflicts.push(record.key);
  }
  if (conflicts.length) throw new Error(`Conflicting built-in records; nothing published: ${conflicts.join(', ')}`);
  const result = { new: pending.length, unchanged: records.length - pending.length, published: 0 };
  if (!publish) return result;
  for (const record of pending) {
    await wait(2000);
    for (let attempt = 0; ; attempt++) {
      await beforeWrite();
      try {
        await rpc('memory.write', {
          ...record, scope: SCOPE, org: ORG, expected_version: 0,
          trigger: 'manual', source_agent: 'plugin-contributions',
        }, token);
      } catch (error) {
        // The write may have succeeded without a reply. Read before any bounded retry.
        const prior = (await list(record.key)).get(record.key);
        if (!await matches(prior, record)) {
          if (prior || !error.retryAfter || attempt >= 2) throw error;
          await wait(error.retryAfter);
          continue;
        }
      }
      const prior = (await list(record.key)).get(record.key);
      if (!await matches(prior, record)) throw new Error(`Read-back verification failed: ${record.key}. Stop and validate again before resuming.`);
      result.published++;
      break;
    }
  }
  return result;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const publish = args.includes('--publish');
  const at = args.indexOf('--summary');
  const summary = at < 0 ? undefined : args[at + 1];
  const files = args.filter((arg, i) => !arg.startsWith('--') && (at < 0 || i !== at + 1));
  let out;
  try {
    const records = readContributions(files);
    for (const record of records) {
      if (process.env.GITHUB_REPOSITORY) record.origin_repo = process.env.GITHUB_REPOSITORY;
      if (Number(process.env.PR_NUMBER)) record.origin_pr = Number(process.env.PR_NUMBER);
    }
    const result = await publishContributions(records, { publish });
    out = `${publish ? 'Published and verified' : 'Validation only'}: ${result.new} new, ${result.unchanged} unchanged, ${result.published} published.\n`;
  } catch (error) {
    out = `Contribution check failed: ${error.message}\n`;
    process.exitCode = 1;
  }
  process.stdout.write(out);
  if (summary) appendFileSync(summary, out);
}
