#!/usr/bin/env node
// Fail when the public LoreKit token (shipped in the package) can read a record that is not part of the
// built-in layer. It lists without a scope, so it covers everything the token can read. The token's scope,
// project::reaper-mcp, is bound to the reaper-mcp org, so a record written there without naming an org
// becomes public unless it is kept personal. Archived records stay readable, so they count too.
//
//   node scripts/check-public-knowledge.mjs
//
// Prints counts only: this repository's Actions logs are public, and a key can itself be private.
// LOREKIT_MCP_URL overrides the server (the tests use a fake one).

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BUILT_IN = 'layer::built-in';
const MAX_PAGES = 200;

const here = dirname(fileURLToPath(import.meta.url));
const knowledgeSrc = readFileSync(join(here, '../apps/reaper-mcp-server/src/tools/knowledge.ts'), 'utf-8');
const READ_TOKEN = knowledgeSrc.match(/BUILTIN_LOREKIT_TOKEN = '(lk_ro_[A-Za-z0-9]+)'/)?.[1];
const MCP_URL = process.env.LOREKIT_MCP_URL || knowledgeSrc.match(/LOREKIT_DEFAULT_URL = '(https:\/\/[^']+)'/)?.[1];
if (!READ_TOKEN || !MCP_URL) throw new Error('Could not read the LoreKit token/URL from tools/knowledge.ts');
const API = MCP_URL.replace(/\/mcp$/, '');

async function count(archived) {
  let records = 0;
  let outside = 0;
  let cursor;
  for (let page = 0; page < MAX_PAGES; page++) {
    const q = new URLSearchParams({ limit: '100' });
    if (archived) q.set('archived', 'true');
    if (cursor) q.set('cursor', cursor);
    const res = await fetch(`${API}/memories?${q}`, {
      headers: { Authorization: `Bearer ${READ_TOKEN}`, 'X-LoreKit-Client': 'api' },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`LoreKit answered ${res.status}`);
    const body = await res.json();
    if (!Array.isArray(body.entries)) throw new Error('LoreKit answered without a list of records');
    records += body.entries.length;
    outside += body.entries.filter((e) => !e.tags?.includes(BUILT_IN)).length;
    if (!body.hasMore) return { records, outside };
    if (!body.nextCursor) throw new Error('LoreKit has more records but gave no cursor to read them');
    cursor = body.nextCursor;
  }
  throw new Error(`More than ${MAX_PAGES} pages of records: raise MAX_PAGES`);
}

const active = await count(false);
const archived = await count(true);

// A token that sees nothing would pass every time without checking anything
if (active.records === 0) throw new Error('The public token sees no records at all, so nothing was checked');

const found = `${active.records} active and ${archived.records} archived records readable`;
if (active.outside + archived.outside > 0) {
  console.error(
    `${active.outside} active and ${archived.outside} archived records outside the built-in layer are PUBLIC (${found}).\n` +
      `List them with the public token. Move org records out of the reaper-mcp org; any other record means the token can read too much.`,
  );
  process.exit(1);
}
console.log(`${found}, all in the built-in layer`);
