#!/usr/bin/env node
// Writes (or checks) the offline copy of the built-in knowledge layer that the server falls back to when
// LoreKit is down: apps/reaper-mcp-server/src/tools/builtin-knowledge.snapshot.json.
//
//   node scripts/snapshot-builtin-knowledge.mjs          fetch the layer from LoreKit and rewrite the file
//   node scripts/snapshot-builtin-knowledge.mjs --check  compare the file with LoreKit; exit 1 on drift
//
// Reads only, with the public lk_ro_ token knowledge.ts ships (REAPER_MCP_LOREKIT_TOKEN/_URL override it).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const knowledgeSrc = readFileSync(join(root, 'apps/reaper-mcp-server/src/tools/knowledge.ts'), 'utf8');
const constant = (name) => knowledgeSrc.match(new RegExp(`${name} = '([^']+)'`))?.[1];

const url = process.env.REAPER_MCP_LOREKIT_URL || constant('LOREKIT_DEFAULT_URL');
const token = process.env.REAPER_MCP_LOREKIT_TOKEN || constant('BUILTIN_LOREKIT_TOKEN');
const scope = constant('BUILTIN_SCOPE');
const builtInTag = constant('BUILTIN_TAG');
const keyPrefixes = ['plugins::', 'mixing-lessons::', 'influences::'];
const bucketTags = ['plugin-knowledge', 'loop::mixing-lessons', 'influence'];
const file = join(root, 'apps/reaper-mcp-server/src/tools/builtin-knowledge.snapshot.json');

if (!url || !token || !scope || !builtInTag) throw new Error('Could not resolve the LoreKit url, token, scope and tag.');
if (!token.startsWith('lk_ro_')) throw new Error('Refusing a LoreKit token that is not read-only.');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The public token is rate limited: wait out a 429 or 5xx (Retry-After when sent) a few times before giving up.
async function call(name, args) {
  let res;
  for (let attempt = 1; ; attempt++) {
    res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }),
      signal: AbortSignal.timeout(30_000),
    });
    if (res.status !== 429 && res.status < 500) break;
    if (attempt === 6) break;
    await sleep((Number(res.headers.get('retry-after')) || 2 ** attempt) * 1000);
  }
  if (!res.ok) throw new Error(`LoreKit HTTP ${res.status}`);
  const body = await res.json();
  const text = body.result?.content?.[0]?.text;
  if (body.error || body.result?.isError) throw new Error(`LoreKit: ${body.error?.message ?? text}`);
  return JSON.parse(text);
}

const isBuiltIn = (e) => e.tags?.includes(builtInTag) && keyPrefixes.some((p) => e.key.startsWith(p));

async function listBuiltIn() {
  const found = new Map();
  for (const tag of bucketTags) {
    let cursor;
    do {
      const page = await call('memory.list', { scope, tags: [tag], view: 'summary', limit: 100, ...(cursor && { cursor }) });
      for (const e of page.entries) if (isBuiltIn(e)) found.set(e.key, e);
      cursor = page.hasMore ? page.nextCursor : undefined;
    } while (cursor);
  }
  return [...found.values()].sort((a, b) => a.key.localeCompare(b.key));
}

async function readAll(entries) {
  const records = [];
  for (const e of entries) {
    const full = await call('memory.read', { scope, key: e.key });
    records.push({ key: e.key, tags: e.tags, updated_at: e.updated_at, value: full.value });
  }
  return records;
}

const entries = await listBuiltIn();
if (process.argv.includes('--check')) {
  const saved = new Map(JSON.parse(readFileSync(file, 'utf8')).records.map((r) => [r.key, r.updated_at]));
  const live = new Map(entries.map((e) => [e.key, e.updated_at]));
  const added = [...live.keys()].filter((k) => !saved.has(k));
  const removed = [...saved.keys()].filter((k) => !live.has(k));
  const changed = [...live.keys()].filter((k) => saved.has(k) && saved.get(k) !== live.get(k));
  if (added.length + removed.length + changed.length === 0) {
    console.log(`Snapshot is current: ${saved.size} records.`);
  } else {
    console.error(`Snapshot is stale: ${added.length} new, ${removed.length} removed, ${changed.length} changed. Run node scripts/snapshot-builtin-knowledge.mjs`);
    process.exit(1);
  }
} else {
  if (entries.length === 0) throw new Error('LoreKit returned no built-in records; refusing to write an empty snapshot.');
  const records = await readAll(entries);
  writeFileSync(file, `${JSON.stringify({ generatedAt: new Date().toISOString(), scope, records }, null, 1)}\n`);
  console.log(`Wrote ${records.length} records (${records.filter((r) => r.key.startsWith('plugins::')).length} plugins) to ${file}`);
}
