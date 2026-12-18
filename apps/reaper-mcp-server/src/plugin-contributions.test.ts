import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { installClaudeAssets } from './claude-assets.js';

const root = resolve(import.meta.dirname, '../../..');
const scratch = resolve(root, '.amp/in/orb-backup/contribution-tests');
mkdirSync(scratch, { recursive: true });
const HEAD = 'a'.repeat(40);
const ORIGINAL = 'b'.repeat(40);
const changed = 'c'.repeat(40);
const contribution = (slug = 'one') => `<!-- lorekit-record
key: plugins::vendor/${slug}
tags: ["plugin-knowledge","category::eq","fx::Example ${slug}"]
-->
# Example ${slug}

Unverified: not tested in REAPER.
`;
// @ts-expect-error standalone .mjs maintainer script
let migratePr: typeof import('../../../scripts/migrate-plugin-pr.mjs').migratePr;
const dirs: string[] = [];
const temp = () => { const dir = mkdtempSync(`${scratch}/run-`); dirs.push(dir); return dir; };
afterEach(() => { for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true }); });

beforeAll(async () => {
  expect(existsSync(resolve(root, 'scripts/migrate-plugin-pr.mjs')), 'The production PR migration entry point must exist').toBe(true);
  ({ migratePr } = await import(resolve(root, 'scripts/migrate-plugin-pr.mjs')));
});

function harness(texts = [contribution()]) {
  const dir = temp();
  const files = texts.map((text, i) => { const file = resolve(dir, `${i}.md`); writeFileSync(file, text); return file; });
  type Memory = Record<string, unknown> & { key: string; value: string; tags: string[]; attributes?: Record<string, unknown> };
  const stored = new Map<string, Memory>();
  const writes: Record<string, unknown>[] = [];
  const pr = { number: 252, user: { login: 'contributor', html_url: 'https://github.com/contributor' }, head: { sha: HEAD, repo: { full_name: 'contributor/reaper-mcp' } } };
  let currentHead = HEAD;
  let failWrite: 'before' | 'after' | 'rate' | 'always-rate' | 'corrupt' | undefined;
  let failed = false;
  const waits: number[] = [];
  const run = (command: string, args: string[]) => {
    if (command === 'bash') return files.join('\n');
    const path = args.find(a => a.startsWith('repos/'));
    if (path?.endsWith('/commits')) return JSON.stringify([[{ sha: ORIGINAL }]]);
    return JSON.stringify([{ ...pr, head: { ...pr.head, sha: currentHead } }]);
  };
  const fetchFn = async (url: string | URL | Request, init?: RequestInit) => {
    if (String(url).includes('/memories?')) return Response.json({ entries: [...stored.values()], hasMore: false });
    const body = JSON.parse(String(init?.body));
    const { name, arguments: args } = body.params;
    if (name === 'memory.read') {
      const memory = stored.get(args.key);
      return Response.json({ result: { content: [{ type: 'text', text: JSON.stringify(memory ?? null) }] } });
    }
    writes.push(args);
    if (failWrite === 'before') throw new Error('Disconnected before response');
    if (failWrite === 'always-rate' || (failWrite === 'rate' && !failed)) {
      failed = true;
      return new Response('', { status: 429, headers: { 'Retry-After': '3' } });
    }
    if (stored.has(args.key)) return Response.json({ error: { message: 'version_conflict' } });
    stored.set(args.key, { ...args, id: args.key, org_id: 'a603ffd4-514b-4834-b1a6-e18b5cac6d4d', version: 1, expires_at: null, value: failWrite === 'corrupt' ? '# Wrong' : args.value });
    if (failWrite === 'after') throw new Error('Disconnected after write');
    return Response.json({ result: { content: [{ type: 'text', text: '{}' }] } });
  };
  const options = { run, fetchFn, wait: async (ms: number) => { waits.push(ms); }, token: 'lk_rw_test', outDir: dir };
  return { options, writes, stored, waits, moveHead: () => { currentHead = changed; }, fail: (mode: typeof failWrite) => { failWrite = mode; } };
}

describe('plugin contribution PR migration', () => {
  it.each(['252', '#252', 'https://github.com/mthines/reaper-mcp/pull/252'])('validates %s without writes and retains warnings', async reference => {
    const h = harness();
    const result = await migratePr(reference, h.options);
    expect(result).toMatchObject({ head: HEAD, new: 1, unchanged: 0, published: 0 });
    expect(h.writes).toHaveLength(0);
  });

  it.each(['0', '-2', '252x', 'https://github.com/other/repo/pull/252', 'https://github.com/mthines/reaper-mcp/pull/252/files'])('refuses invalid or foreign reference %s', async reference => {
    const h = harness();
    await expect(migratePr(reference, h.options)).rejects.toThrow(/PR number|PR URL/);
    expect(h.writes).toHaveLength(0);
  });

  it('requires the validated head and private write credentials for publication', async () => {
    const h = harness();
    await expect(migratePr('252', { ...h.options, publish: true })).rejects.toThrow(/expected-head/);
    await expect(migratePr('252', { ...h.options, publish: true, expectedHead: changed })).rejects.toThrow(/head/i);
    await expect(migratePr('252', { ...h.options, publish: true, expectedHead: HEAD, token: '' })).rejects.toThrow(/LOREKIT_PUBLISH_TOKEN/);
    expect(h.writes).toHaveLength(0);
  });

  it('publishes with create-only attribution, verifies it, and skips exact records on resume', async () => {
    const h = harness();
    const result = await migratePr('252', { ...h.options, publish: true, expectedHead: HEAD });
    expect(result).toMatchObject({ published: 1, unchanged: 0 });
    const memory = h.stored.get('plugins::vendor/one');
    expect(memory).toMatchObject({ scope: 'project::reaper-mcp', org: 'reaper-mcp', expected_version: 0, origin_repo: 'mthines/reaper-mcp', origin_pr: 252, origin_commit: HEAD,
      attributes: { 'contribution.author': 'contributor', 'contribution.author.url': 'https://github.com/contributor', 'contribution.original.commit': ORIGINAL } });
    expect(memory?.value).toContain('Unverified: not tested in REAPER.');
    expect(memory?.value).toContain('Contributed by [@contributor](https://github.com/contributor)');
    const resumed = await migratePr('252', { ...h.options, publish: true, expectedHead: HEAD });
    expect(resumed).toMatchObject({ published: 0, unchanged: 1 });
    expect(h.writes).toHaveLength(1);
    expect(h.waits).toContain(2000);
  });

  it('finds a later conflict before writing an earlier new record', async () => {
    const h = harness([contribution(), contribution('two')]);
    h.stored.set('plugins::vendor/two', { key: 'plugins::vendor/two', scope: 'project::reaper-mcp', org_id: 'a603ffd4-514b-4834-b1a6-e18b5cac6d4d', value: '# Different knowledge', tags: ['plugin-knowledge', 'layer::built-in'] });
    await expect(migratePr('252', { ...h.options, publish: true, expectedHead: HEAD })).rejects.toThrow(/conflict/i);
    expect(h.writes).toHaveLength(0);
  });

  it.each(['before', 'after', 'rate', 'always-rate', 'corrupt'] as const)('reconciles %s write outcomes without blind retries', async mode => {
    const h = harness();
    h.fail(mode);
    const run = migratePr('252', { ...h.options, publish: true, expectedHead: HEAD });
    if (mode === 'after' || mode === 'rate') {
      expect(await run).toMatchObject({ published: 1 });
      expect(h.stored.size).toBe(1);
      expect(h.writes).toHaveLength(mode === 'rate' ? 2 : 1);
      if (mode === 'rate') expect(h.waits).toContain(3000);
    } else {
      await expect(run).rejects.toThrow();
      expect(h.writes.length).toBeLessThanOrEqual(3);
    }
  });

  it('stops if the head moves between validation and a write', async () => {
    const h = harness();
    const options = { ...h.options, publish: true, expectedHead: HEAD, wait: async () => { h.moveHead(); } };
    await expect(migratePr('252', options)).rejects.toThrow(/head/i);
    expect(h.writes).toHaveLength(0);
  });

  it('refuses invalid or duplicate records before writes', async () => {
    for (const texts of [[contribution(), contribution()], [contribution(), '# No record header']]) {
      const h = harness(texts);
      await expect(migratePr('252', { ...h.options, publish: true, expectedHead: HEAD })).rejects.toThrow();
      expect(h.writes).toHaveLength(0);
    }
  });

  it.each(['mixed', 'modified', 'unreadable', 'moved'])('refuses %s PR downloads through the production fetcher', mode => {
    const dir = temp();
    const listing = mode === 'mixed' ? 'added\tknowledge/contributions/new.md\nmodified\tsrc/code.ts' : `${mode === 'modified' ? 'modified' : 'added'}\tknowledge/contributions/new.md`;
    writeFileSync(resolve(dir, 'gh'), `#!/bin/bash
case "$*" in
  */files*) ${mode === 'unreadable' ? 'exit 1' : `printf '%s\\n' '${listing}'`} ;;
  */contents/*) printf '%s' '${contribution()}' ;;
  *) printf '%s' '${mode === 'moved' ? changed : HEAD}' ;;
esac
`, { mode: 0o755 });
    expect(() => execFileSync('bash', [resolve(root, 'scripts/fetch-pr-contributions.sh'), 'mthines/reaper-mcp', '252', HEAD, resolve(dir, 'data')], { env: { ...process.env, PATH: `${dir}:${process.env.PATH}` }, stdio: 'pipe' })).toThrow();
  });

  it('keeps the maintainer command slash-only, documented and out of installed assets', () => {
    const skillDir = resolve(root, '.claude/skills/migrating-plugin-pr');
    expect(existsSync(resolve(skillDir, '.repo-only'))).toBe(true);
    const skill = readFileSync(resolve(skillDir, 'SKILL.md'), 'utf8');
    expect(skill).toContain('disable-model-invocation: true');
    const guide = readFileSync(resolve(root, 'knowledge/contributions/README.md'), 'utf8');
    expect(guide).toContain('/migrating-plugin-pr 252');
    expect(guide).toContain('/migrating-plugin-pr https://github.com/mthines/reaper-mcp/pull/252');
    const result = installClaudeAssets(resolve(root, '.claude'), temp(), { dryRun: true, include: ['skills'] });
    expect(result.installed.some(path => path.includes('migrating-plugin-pr'))).toBe(false);
  });
});
