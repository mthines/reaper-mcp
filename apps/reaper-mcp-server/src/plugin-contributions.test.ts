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
const contribution = (slug = 'one', body = 'Unverified: not tested in REAPER.', tags = '"plugin-knowledge","category::eq","fx::Example ' + slug + '"') => `<!-- lorekit-record
key: plugins::vendor/${slug}
tags: [${tags}]
-->
# Example ${slug}

${body}
`;
const BUILTIN = 'a603ffd4-514b-4834-b1a6-e18b5cac6d4d';
// @ts-expect-error standalone .mjs maintainer script
let backfillContributors: typeof import('../../../scripts/backfill-plugin-contributors.mjs').backfillContributors;
// @ts-expect-error standalone .mjs maintainer script
let applyResolutions: typeof import('../../../scripts/apply-plugin-resolutions.mjs').applyResolutions;
// @ts-expect-error standalone .mjs maintainer script
let migratePr: typeof import('../../../scripts/migrate-plugin-pr.mjs').migratePr;
const dirs: string[] = [];
const temp = () => { const dir = mkdtempSync(`${scratch}/run-`); dirs.push(dir); return dir; };
afterEach(() => { for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true }); });

beforeAll(async () => {
  expect(existsSync(resolve(root, 'scripts/migrate-plugin-pr.mjs')), 'The production PR migration entry point must exist').toBe(true);
  ({ migratePr } = await import(resolve(root, 'scripts/migrate-plugin-pr.mjs')));
  ({ backfillContributors } = await import(resolve(root, 'scripts/backfill-plugin-contributors.mjs')).catch(() => ({ backfillContributors: async () => { throw new Error('backfill-plugin-contributors.mjs does not exist'); } })));
  ({ applyResolutions } = await import(resolve(root, 'scripts/apply-plugin-resolutions.mjs')).catch(() => ({ applyResolutions: async () => { throw new Error('apply-plugin-resolutions.mjs does not exist'); } })));
});

function harness(texts = [contribution()]) {
  const dir = temp();
  const files = texts.map((text, i) => { const file = resolve(dir, `${i}.md`); writeFileSync(file, text); return file; });
  type Memory = Record<string, unknown> & { key: string; value: string; tags: string[]; attributes?: Record<string, unknown> };
  const stored = new Map<string, Memory>();
  const writes: Record<string, unknown>[] = [];
  let lists = 0;
  const concurrent = new Set<string>();
  const pr = { number: 252, user: { login: 'contributor', html_url: 'https://github.com/contributor' }, head: { sha: HEAD, repo: { full_name: 'contributor/reaper-mcp' } } };
  let currentHead = HEAD;
  let failWrite: 'before' | 'after' | 'rate' | 'always-rate' | 'corrupt' | 'drop-attributes' | 'drop-origin' | undefined;
  let failed = false;
  const waits: number[] = [];
  const run = (command: string, args: string[]) => {
    if (command === 'bash') return files.join('\n');
    const path = args.find(a => a.startsWith('repos/'));
    if (path?.endsWith('/commits')) return JSON.stringify([[{ sha: ORIGINAL }]]);
    return JSON.stringify([{ ...pr, head: { ...pr.head, sha: currentHead } }]);
  };
  const fetchFn = async (url: string | URL | Request, init?: RequestInit) => {
    if (String(url).includes('/memories?')) {
      lists++;
      const prefix = new URL(String(url)).searchParams.get('key_prefix') ?? '';
      return Response.json({ entries: [...stored.values()].filter(m => m.key.startsWith(prefix)), hasMore: false });
    }
    const body = JSON.parse(String(init?.body));
    const { name, arguments: args } = body.params;
    if (name === 'memory.read') {
      // What LoreKit's memory.read really returns: no key, tags or origin fields (those come from the list)
      const memory = stored.get(args.key);
      const read = memory && { id: memory.id, scope: memory.scope, value: memory.value, updated_at: '2026-12-19T00:00:00Z', version: memory.version, attributes: memory.attributes };
      return Response.json({ result: { content: [{ type: 'text', text: JSON.stringify(read ?? null) }] } });
    }
    writes.push(args);
    if (failWrite === 'before') throw new Error('Disconnected before response');
    if (failWrite === 'always-rate' || (failWrite === 'rate' && !failed)) {
      failed = true;
      return new Response('', { status: 429, headers: { 'Retry-After': '3' } });
    }
    const prior = stored.get(args.key);
    if (prior && concurrent.has(args.key)) prior.version = Number(prior.version) + 1;
    if (prior ? args.expected_version !== prior.version : args.expected_version !== 0) return Response.json({ error: { message: 'version_conflict' } });
    stored.set(args.key, { ...args, id: args.key, org_id: BUILTIN, version: Number(prior?.version ?? 0) + 1, expires_at: null, value: failWrite === 'corrupt' ? '# Wrong' : args.value });
    if (failWrite === 'drop-attributes') delete stored.get(args.key)!.attributes;
    if (failWrite === 'drop-origin') delete stored.get(args.key)!.origin_pr;
    if (failWrite === 'after') throw new Error('Disconnected after write');
    return Response.json({ result: { content: [{ type: 'text', text: '{}' }] } });
  };
  const options = { run, fetchFn, wait: async (ms: number) => { waits.push(ms); }, token: 'lk_rw_test', outDir: dir };
  const seed = (key: string, value: string, tags: string[], version = 3, attributes: Record<string, unknown> = { 'contribution.author': 'first' }) =>
    stored.set(key, { key, value, tags: [...tags, 'layer::built-in'], version, attributes, origin_repo: 'mthines/reaper-mcp', origin_pr: 200, origin_commit: 'd'.repeat(40), scope: 'project::reaper-mcp', id: key, org_id: BUILTIN, expires_at: null });
  return { options, writes, stored, waits, seed, concurrent, lists: () => lists, dir, moveHead: () => { currentHead = changed; }, fail: (mode: typeof failWrite) => { failWrite = mode; } };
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
    expect(h.waits).not.toContain(2000);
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

  it.each(['drop-attributes', 'drop-origin'] as const)('fails the read-back when the stored record lost its attribution (%s)', async mode => {
    const h = harness();
    h.fail(mode);
    await expect(migratePr('252', { ...h.options, publish: true, expectedHead: HEAD })).rejects.toThrow(/Read-back verification failed/);
  });

  it('stops if the head moves between validation and a write', async () => {
    const h = harness();
    const fetchFn = async (url: string | URL | Request, init?: RequestInit) => {
      const res = await h.options.fetchFn(url, init);
      if (String(url).includes('/memories?')) h.moveHead();
      return res;
    };
    const options = { ...h.options, publish: true, expectedHead: HEAD, fetchFn };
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
    for (const text of [guide, skill]) {
      expect(text).toContain('conflicts.json');
      expect(text).toContain('apply-plugin-resolutions');
      expect(text).toContain('backfill-plugin-contributors');
      expect(text).not.toMatch(/refuses differing existing records|create-only writes/);
    }
    const result = installClaudeAssets(resolve(root, '.claude'), temp(), { dryRun: true, include: ['skills'] });
    expect(result.installed.some(path => path.includes('migrating-plugin-pr'))).toBe(false);
  });
});

const SETTINGS = (items: string[]) => `## Recommended settings\n\n${items.map(i => `- ${i}`).join('\n')}`;
const STORED = `# Example one\n\n${SETTINGS(['Ratio 4:1', 'Attack 10 ms'])}\n\n## Learned notes\n\nExisting note.\n\n## Contribution provenance\n\nContributed by [@first](https://github.com/first) in [mthines/reaper-mcp#200](https://github.com/mthines/reaper-mcp/pull/200).`;
const STORED_TAGS = ['plugin-knowledge', 'category::eq', 'fx::Example one', 'contributor::first'];
const publish = (h: ReturnType<typeof harness>) => migratePr('252', { ...h.options, publish: true, expectedHead: HEAD });
const readJson = (file: string) => JSON.parse(readFileSync(file, 'utf8'));

describe('plugin contribution merging', () => {
  it('merges new items into an existing record with the stored version and skips identical records', async () => {
    const h = harness([
      contribution('one', `${SETTINGS(['Ratio 4:1', 'Release 100 ms'])}\n\n## Presets worth knowing\n\n- Warm`),
      contribution('two'),
    ]);
    h.seed('plugins::vendor/one', STORED, STORED_TAGS);
    const result = await publish(h);
    expect(result).toMatchObject({ new: 1, merged: 1, conflicts: 0, published: 2 });
    const merge = h.writes.find(w => w.key === 'plugins::vendor/one')!;
    expect(merge.expected_version).toBe(3);
    const value = String(merge.value);
    expect(value.match(/Ratio 4:1/g)).toHaveLength(1);
    for (const kept of ['- Attack 10 ms', '- Release 100 ms', '## Presets worth knowing', '- Warm', 'Existing note.', 'Contributed by [@first]', 'Contributed by [@contributor](https://github.com/contributor)']) expect(value).toContain(kept);
    expect(merge.tags).toEqual(expect.arrayContaining([...STORED_TAGS, 'contributor::contributor', 'layer::built-in']));
    expect(merge.attributes).toMatchObject({ 'contribution.author': 'first' });
    const again = await publish(h);
    expect(again).toMatchObject({ new: 0, merged: 0, unchanged: 2, published: 0 });
    expect(h.writes).toHaveLength(2);
  });

  it('merges tables, subsections and extended prose, and flags a table row with other text (merges)', async () => {
    const table = (rows: string[]) => `| Parameter | Range |\n| --- | --- |\n${rows.join('\n')}`;
    const stored = `# Example one\n\n## What it does\n\nA compressor.\n\n## Key parameters by name\n\n${table(['| Ratio | 1-20 |', '| Attack | 1-100 ms |'])}\n\n## Presets worth knowing\n\n### Lead\n\nBright.`;
    const incoming = `## What it does\n\nA compressor with a sidechain filter.\n\n## Key parameters by name\n\n${table(['| Ratio | 1-10 |', '| Release | 5-500 ms |'])}\n\n## Presets worth knowing\n\n### Lead\n\nBright.\n\n### Bass\n\nTight.`;
    const h = harness([contribution('one', incoming)]);
    h.seed('plugins::vendor/one', stored, ['plugin-knowledge', 'category::eq']);
    expect(await publish(h)).toMatchObject({ merged: 0, conflicts: 1, published: 0 });
    const [entry] = readJson(`${h.dir}/conflicts.json`);
    expect(entry.conflicts).toEqual([{ field: 'section:Key parameters by name#row:ratio', existing: '| Ratio | 1-20 |', incoming: '| Ratio | 1-10 |' }]);
    const base = String(entry.base.value);
    for (const kept of ['A compressor with a sidechain filter.', '| Release | 5-500 ms |', '| Ratio | 1-20 |', '### Bass', 'Tight.']) expect(base).toContain(kept);
    expect(base).not.toContain('| Ratio | 1-10 |');
    expect(base.match(/### Lead/g)).toHaveLength(1);
  });

  it('ignores spacing around table pipes and never adds a second header row', async () => {
    const stored = '# Example one\n\n## Key parameters by name\n\n| Parameter | Range |\n|---|---|\n| Ratio | 1-20 |';
    const spaced = '## Key parameters by name\n\n| Parameter | Range |\n| --- | --- |\n|Ratio|1-20|\n| Release | 5-500 ms |';
    const h = harness([contribution('one', spaced)]);
    h.seed('plugins::vendor/one', stored, ['plugin-knowledge', 'category::eq']);
    expect(await publish(h)).toMatchObject({ merged: 1, conflicts: 0, published: 1 });
    const value = String(h.stored.get('plugins::vendor/one')!.value);
    expect(value).toContain('| Release | 5-500 ms |');
    expect(value.split('\n').filter(l => /^\|\s*-/.test(l))).toHaveLength(1);
    expect(value.match(/\| Parameter \| Range \|/g)).toHaveLength(1);
    const renamed = harness([contribution('one', '## Key parameters by name\n\n| Name | Range |\n| --- | --- |\n| Release | 5-500 ms |')]);
    renamed.seed('plugins::vendor/one', stored, ['plugin-knowledge', 'category::eq']);
    expect(await publish(renamed)).toMatchObject({ merged: 0, conflicts: 1 });
    const [entry] = readJson(`${renamed.dir}/conflicts.json`);
    expect(entry.conflicts).toEqual([{ field: 'section:Key parameters by name#header', existing: '| Parameter | Range |', incoming: '| Name | Range |' }]);
    expect(entry.base.value).toContain('| Release | 5-500 ms |');
    expect(entry.base.value).not.toContain('| Name | Range |');
    expect(String(entry.base.value).split('\n').filter((l: string) => /^\|\s*-/.test(l))).toHaveLength(1);
  });

  it('keeps the stored record when its version moved under a merge (version guard)', async () => {
    const h = harness([contribution('one', SETTINGS(['Release 100 ms'])), contribution('two')]);
    h.seed('plugins::vendor/one', STORED, STORED_TAGS);
    h.concurrent.add('plugins::vendor/one');
    const result = await publish(h);
    expect(result).toMatchObject({ stale: ['plugins::vendor/one'], published: 1 });
    expect(h.writes.filter(w => w.key === 'plugins::vendor/one')).toHaveLength(1);
    expect(h.stored.get('plugins::vendor/one')!.value).toBe(STORED);
    expect(h.stored.has('plugins::vendor/two')).toBe(true);
  });

  it('leaves a record that moved between the list and the read for a rerun, never reverting the edit (real read shape)', async () => {
    const h = harness([contribution('one', SETTINGS(['Ratio 4:1', 'Release 100 ms'])), contribution('two')]);
    h.seed('plugins::vendor/one', STORED, STORED_TAGS);
    let edited = false;
    const fetchFn = async (url: string | URL | Request, init?: RequestInit) => {
      if (!edited && !String(url).includes('/memories?') && JSON.parse(String(init?.body)).params.name === 'memory.read') {
        edited = true;
        const memory = h.stored.get('plugins::vendor/one')!;
        memory.value = memory.value.replace('- Attack 10 ms', '- Attack 10 ms\n- Knee 6 dB');
        memory.version = 4;
      }
      return h.options.fetchFn(url, init);
    };
    expect(await migratePr('252', { ...h.options, fetchFn, publish: true, expectedHead: HEAD })).toMatchObject({ stale: ['plugins::vendor/one'], published: 1 });
    expect(h.writes.map(w => w.key)).toEqual(['plugins::vendor/two']);
    expect(String(h.stored.get('plugins::vendor/one')!.value)).toContain('- Knee 6 dB');
  });

  it('writes nothing for a conflict, reports it in conflicts.json and still publishes the rest', async () => {
    const h = harness([
      contribution('one', '## What it does\n\nIt is an equalizer.', '"plugin-knowledge","category::compressor"'),
      contribution('two'),
    ]);
    h.seed('plugins::vendor/one', `# Example one\n\n## What it does\n\nIt is a compressor.`, ['plugin-knowledge', 'category::eq'], 5);
    const result = await publish(h);
    expect(result).toMatchObject({ new: 1, merged: 0, conflicts: 1, published: 1 });
    expect(h.writes.map(w => w.key)).toEqual(['plugins::vendor/two']);
    const [entry] = readJson(`${h.dir}/conflicts.json`);
    expect(entry).toMatchObject({ key: 'plugins::vendor/one', version: 5 });
    expect(entry.existing.tags).toEqual(['plugin-knowledge', 'category::eq', 'layer::built-in']);
    expect(entry.conflicts).toEqual(expect.arrayContaining([
      { field: 'section:What it does', existing: 'It is a compressor.', incoming: 'It is an equalizer.' },
      { field: 'tag:category', existing: 'category::eq', incoming: 'category::compressor' },
    ]));
  });

  it('applies resolutions with the recorded version, and refuses bad ones without writing', async () => {
    const h = harness([contribution('one', '## What it does\n\nIt is an equalizer.\n\n## Presets worth knowing\n\n- Warm')]);
    h.seed('plugins::vendor/one', '# Example one\n\n## What it does\n\nIt is a compressor.', ['plugin-knowledge', 'category::eq'], 5);
    await publish(h);
    const conflictsFile = `${h.dir}/conflicts.json`;
    const resolutionsFile = `${h.dir}/resolutions.json`;
    expect(readJson(conflictsFile)[0].conflicts.map((c: { field: string }) => c.field)).toEqual(['section:What it does']);
    const decide = (resolutions: unknown) => { writeFileSync(resolutionsFile, JSON.stringify({ resolutions })); return applyResolutions(conflictsFile, resolutionsFile, { ...h.options, publish: true }); };
    const good = { key: 'plugins::vendor/one', field: 'section:What it does', decision: 'merged', text: 'It is an equalizer with a compressor mode.', reason: 'both are true' };
    for (const bad of [
      [{ ...good, decision: 'maybe' }],
      [{ ...good, field: 'section:Nope' }],
      [{ ...good, key: 'plugins::vendor/zzz' }],
      [{ ...good, text: '' }],
      [{ ...good, reason: '' }],
      [],
    ]) await expect(decide(bad)).rejects.toThrow();
    h.stored.get('plugins::vendor/one')!.version = 6;
    await expect(decide([good])).rejects.toThrow(/version|stale/i);
    expect(h.writes).toHaveLength(0);
    h.stored.get('plugins::vendor/one')!.version = 5;
    expect(await decide([good])).toMatchObject({ applied: 1 });
    const stored = h.stored.get('plugins::vendor/one')!;
    expect(h.writes[0].expected_version).toBe(5);
    expect(stored.value).toContain('It is an equalizer with a compressor mode.');
    expect(stored.value).not.toContain('It is a compressor.');
    expect(stored.value).toContain('- Warm');
    expect(stored.value).toContain('both are true');
  });

  it('resolves a conflict whose text also appears in another section, changing only the named one', async () => {
    const table = (ratio: string) => `| Parameter | Range |\n| --- | --- |\n| Ratio | ${ratio} |`;
    const stored = `# Example one\n\n## Key parameters by name\n\n${table('1-20')}\n\n## Sidechain parameters\n\n${table('1-20')}`;
    const h = harness([contribution('one', `## Key parameters by name\n\n${table('1-10')}`)]);
    h.seed('plugins::vendor/one', stored, ['plugin-knowledge', 'category::eq'], 2);
    await publish(h);
    const field = 'section:Key parameters by name#row:ratio';
    expect(readJson(`${h.dir}/conflicts.json`)[0].conflicts.map((c: { field: string }) => c.field)).toEqual([field]);
    writeFileSync(`${h.dir}/resolutions.json`, JSON.stringify({ resolutions: [{ key: 'plugins::vendor/one', field, decision: 'take_incoming', reason: 'newer range' }] }));
    await applyResolutions(`${h.dir}/conflicts.json`, `${h.dir}/resolutions.json`, { ...h.options, publish: true });
    const value = String(h.stored.get('plugins::vendor/one')!.value);
    expect(value.match(/\| Ratio \| 1-10 \|/g)).toHaveLength(1);
    expect(value.match(/\| Ratio \| 1-20 \|/g)).toHaveLength(1);
    expect(value.indexOf('| Ratio | 1-10 |')).toBeLessThan(value.indexOf('## Sidechain parameters'));
  });

  it('resolves a header conflict whose stored header appears twice in its section', async () => {
    const stored = '# Example one\n\n## Key parameters by name\n\n| Name | Range |\n| --- | --- |\n| Ratio | 1-20 |\n| Name | Range |';
    const h = harness([contribution('one', '## Key parameters by name\n\n| Parameter | Value |\n| --- | --- |\n| Ratio | 1-20 |')]);
    h.seed('plugins::vendor/one', stored, ['plugin-knowledge', 'category::eq'], 2);
    await publish(h);
    const field = 'section:Key parameters by name#header';
    expect(readJson(`${h.dir}/conflicts.json`)[0].conflicts.map((c: { field: string }) => c.field)).toEqual([field]);
    writeFileSync(`${h.dir}/resolutions.json`, JSON.stringify({ resolutions: [{ key: 'plugins::vendor/one', field, decision: 'take_incoming', reason: 'clearer names' }] }));
    await applyResolutions(`${h.dir}/conflicts.json`, `${h.dir}/resolutions.json`, { ...h.options, publish: true });
    const value = String(h.stored.get('plugins::vendor/one')!.value);
    expect(value.match(/\| Parameter \| Value \|/g)).toHaveLength(2);
    expect(value).not.toContain('| Name | Range |');
  });

  it('fails the apply read-back when the stored record lost its attributes', async () => {
    const h = harness([contribution('one', '## What it does\n\nIt is an equalizer.')]);
    h.seed('plugins::vendor/one', '# Example one\n\n## What it does\n\nIt is a compressor.', ['plugin-knowledge', 'category::eq'], 2);
    await publish(h);
    writeFileSync(`${h.dir}/resolutions.json`, JSON.stringify({ resolutions: [{ key: 'plugins::vendor/one', field: 'section:What it does', decision: 'take_incoming', reason: 'maintainer call' }] }));
    h.fail('drop-attributes');
    await expect(applyResolutions(`${h.dir}/conflicts.json`, `${h.dir}/resolutions.json`, { ...h.options, publish: true })).rejects.toThrow(/Read-back verification failed/);
  });

  it.each(['keep_existing', 'take_incoming'])('resolves a conflict with %s', async decision => {
    const h = harness([contribution('one', '## What it does\n\nIt is an equalizer.')]);
    h.seed('plugins::vendor/one', '# Example one\n\n## What it does\n\nIt is a compressor.', ['plugin-knowledge', 'category::eq'], 2);
    await publish(h);
    writeFileSync(`${h.dir}/resolutions.json`, JSON.stringify({ resolutions: [{ key: 'plugins::vendor/one', field: 'section:What it does', decision, reason: 'maintainer call' }] }));
    await applyResolutions(`${h.dir}/conflicts.json`, `${h.dir}/resolutions.json`, { ...h.options, publish: true });
    const value = String(h.stored.get('plugins::vendor/one')!.value);
    expect(value).toContain(decision === 'keep_existing' ? 'It is a compressor.' : 'It is an equalizer.');
    expect(value).not.toContain(decision === 'keep_existing' ? 'It is an equalizer.' : 'It is a compressor.');
  });

  it('tags new records with the contributor, and refuses a contributor tag inside a contribution file', async () => {
    const h = harness([contribution('one')]);
    await publish(h);
    expect(h.stored.get('plugins::vendor/one')!.tags).toContain('contributor::contributor');
    const bad = harness([contribution('one', 'Body.', '"plugin-knowledge","contributor::someone-else"')]);
    await expect(publish(bad)).rejects.toThrow(/not allowed/);
    expect(bad.writes).toHaveLength(0);
  });

  it('paces writes by Retry-After only and lists the layer a fixed number of times (pacing)', async () => {
    const h = harness(['a', 'b', 'c', 'd'].map(slug => contribution(slug)));
    await publish(h);
    expect(h.waits).toEqual([]);
    expect(h.lists()).toBeLessThanOrEqual(2);
    const limited = harness(['a', 'b'].map(slug => contribution(slug)));
    limited.fail('rate');
    await publish(limited);
    expect(limited.waits).toEqual([3000]);
  });
});

const credit = (login: string, pr = 200) => `Contributed by [@${login}](https://github.com/${login}) in [mthines/reaper-mcp#${pr}](https://github.com/mthines/reaper-mcp/pull/${pr}).\nOriginal contribution: [abc1234](https://github.com/${login}/reaper-mcp/commit/abc1234).`;
const credited = (title: string, ...logins: string[]) => `# ${title}\n\n## What it does\n\nIt does things.\n\n## Contribution provenance\n\n${logins.map((l, i) => credit(l, 200 + i)).join('\n\n')}`;

describe('contributor backfill', () => {
  const setup = () => {
    const h = harness([]);
    h.seed('plugins::vendor/a', credited('A', 'first'), ['plugin-knowledge'], 1);
    h.seed('plugins::vendor/b', credited('B', 'first', 'second'), ['plugin-knowledge', 'category::eq'], 4, { 'contribution.author': 'first', extra: 'kept' });
    h.seed('plugins::vendor/c', '# C\n\n## What it does\n\nA maintainer record without credit.', ['plugin-knowledge'], 2);
    h.seed('plugins::vendor/d', credited('D', 'first'), ['plugin-knowledge', 'contributor::first'], 2);
    return h;
  };

  it('reports a dry run without writing, then tags each credited login and skips the rest (backfill)', async () => {
    const h = setup();
    expect(await backfillContributors({ ...h.options, publish: false })).toMatchObject({ tagged: 2, alreadyTagged: 1, noCredit: 1, published: 0 });
    expect(h.writes).toHaveLength(0);
    expect(await backfillContributors({ ...h.options, publish: true })).toMatchObject({ tagged: 2, alreadyTagged: 1, noCredit: 1, stale: [], published: 2 });
    const [a, b] = [h.stored.get('plugins::vendor/a')!, h.stored.get('plugins::vendor/b')!];
    expect(a.tags).toEqual(expect.arrayContaining(['plugin-knowledge', 'layer::built-in', 'contributor::first']));
    expect(b.tags).toEqual(expect.arrayContaining(['plugin-knowledge', 'category::eq', 'contributor::first', 'contributor::second']));
    expect(h.writes.map(w => [w.key, w.expected_version])).toEqual([['plugins::vendor/a', 1], ['plugins::vendor/b', 4]]);
    expect(b.value).toBe(credited('B', 'first', 'second'));
    expect(b.attributes).toMatchObject({ 'contribution.author': 'first', extra: 'kept' });
    expect(b).toMatchObject({ origin_repo: 'mthines/reaper-mcp', origin_pr: 200, origin_commit: 'd'.repeat(40) });
    expect(h.stored.get('plugins::vendor/c')!.tags).not.toContain('contributor::first');
    expect(await backfillContributors({ ...h.options, publish: true })).toMatchObject({ tagged: 0, alreadyTagged: 3, noCredit: 1, published: 0 });
    expect(h.writes).toHaveLength(2);
  });

  it('reports a record whose version moved as stale, and refuses to write without a write token (backfill guards)', async () => {
    const h = setup();
    h.concurrent.add('plugins::vendor/a');
    expect(await backfillContributors({ ...h.options, publish: true })).toMatchObject({ stale: ['plugins::vendor/a'], published: 1 });
    expect(h.stored.get('plugins::vendor/a')!.tags).not.toContain('contributor::first');
    await expect(backfillContributors({ ...setup().options, publish: true, token: '' })).rejects.toThrow(/LOREKIT_PUBLISH_TOKEN/);
  });

  it('leaves records that moved between the list and the read untouched and reports them as stale (real read shape)', async () => {
    const h = setup();
    const edited = `${credited('A', 'first')}\n\nEdited meanwhile.`;
    const fetchFn = async (url: string | URL | Request, init?: RequestInit) => {
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      if (body?.params?.name === 'memory.read' && body.params.arguments.key === 'plugins::vendor/a') Object.assign(h.stored.get('plugins::vendor/a')!, { value: edited, version: 2 });
      if (body?.params?.name === 'memory.read' && body.params.arguments.key === 'plugins::vendor/b') Object.assign(h.stored.get('plugins::vendor/b')!, { tags: ['plugin-knowledge', 'layer::built-in', 'contributor::first', 'contributor::second'], version: 5 });
      return h.options.fetchFn(url, init);
    };
    expect(await backfillContributors({ ...h.options, fetchFn, publish: true })).toMatchObject({ tagged: 2, stale: ['plugins::vendor/a', 'plugins::vendor/b'], published: 0 });
    expect(h.writes).toHaveLength(0);
    expect(h.stored.get('plugins::vendor/a')).toMatchObject({ value: edited, version: 2 });
  });

  it('keeps the origin fields of a record a merge rewrites (origin fields)', async () => {
    const h = harness([contribution('one', '## Presets worth knowing\n\n- Warm')]);
    h.seed('plugins::vendor/one', '# Example one\n\n## What it does\n\nIt does things.', ['plugin-knowledge', 'category::eq'], 3);
    await migratePr('252', { ...h.options, publish: true, expectedHead: HEAD });
    expect(h.stored.get('plugins::vendor/one')).toMatchObject({ version: 4, origin_repo: 'mthines/reaper-mcp', origin_pr: 200, origin_commit: 'd'.repeat(40) });
  });
});

describe('influence contributions', () => {
  const record = (key: string, tags: string[], value: string) =>
    `<!-- lorekit-record\nkey: ${key}\ntags: ${JSON.stringify(tags)}\n-->\n${value}\n`;
  const profile = record('influences::erra/drums', ['influence', 'influence::erra/drums'], '# ERRA drums');
  const pattern = (origin: string[], key = 'influences::erra/drums/fills', id = 'erra/drums') =>
    record(key, ['influence', `influence::${id}`, ...origin], '## Tom run\nDown the toms.');
  const read = async (text: string, env: Record<string, string> = { REAPER_MCP_FLAGS: '{"influence-styles":"on"}' }) => {
    const { readContributions } = await import(resolve(root, 'scripts/publish-plugin-contributions.mjs'));
    const file = `${temp()}/one.md`;
    writeFileSync(file, text);
    return readContributions([file], undefined, env) as { key: string; tags: string[] }[];
  };

  it('influence records are accepted as original or own patterns', async () => {
    const records = await read(profile + pattern(['origin::original']) + pattern(['origin::mine'], 'influences::erra/drums/grooves'));
    expect(records.map((r) => r.key)).toEqual(['influences::erra/drums', 'influences::erra/drums/fills', 'influences::erra/drums/grooves']);
    expect(records[0].tags).toContain('layer::built-in');
  });

  it.each([
    ['a title', '# ERRA bass fills'],
    ['conversion notes', 'Original riffs. Convert with instrument bass.'],
  ])('accepts an influence pattern record that opens with %s', async (_label, first) => {
    const text = record('influences::erra/drums/fills', ['influence', 'influence::erra/drums', 'origin::original'], `${first}\n\n## Tom run\nDown the toms.`);
    await expect(read(text)).resolves.toHaveLength(1);
  });

  it.each([
    ['an influence pattern record with no section', record('influences::erra/drums/fills', ['influence', 'influence::erra/drums', 'origin::original'], '# ERRA drum fills\nDown the toms.'), /## Pattern name/],
    ['transcribed influence patterns', pattern(['origin::transcribed']), /transcribed/],
    ['influence patterns without an origin', pattern([]), /origin/],
    ['an influence tag that names another record', pattern(['origin::original'], 'influences::erra/drums/fills', 'tesseract/drums'), /influence::erra\/drums/],
    ['a transcribed influence profile', record('influences::erra/drums', ['influence', 'influence::erra/drums', 'origin::transcribed'], '# ERRA drums'), /transcribed/],
  ])('refuses %s', async (_label, text, error) => {
    await expect(read(text)).rejects.toThrow(error);
  });

  it('publisher takes influence records only while the flag is forced on', async () => {
    await expect(read(profile, {})).rejects.toThrow(/plugins::<vendor>/);
    await expect(read(profile)).resolves.toHaveLength(1);
  });

  it.each([
    ['profile', 'influences::erra/drums', '# ERRA drums\n\n## Sound\n\n', 'section:Sound'],
    ['pattern record', 'influences::erra/drums/fills', '## Tom run\n\n', 'section:Tom run'],
    ['titled pattern record', 'influences::erra/drums/fills', '# ERRA drum fills\n\n## Tom run\n\n', 'section:Tom run'],
  ])('resolves a conflict in an influence %s and reads it back', async (_kind, key, start, field) => {
    const { publishContributions } = await import(resolve(root, 'scripts/publish-plugin-contributions.mjs'));
    const h = harness();
    const conflictsFile = `${h.dir}/conflicts.json`;
    const resolutionsFile = `${h.dir}/resolutions.json`;
    const tags = ['influence', 'influence::erra/drums'];
    h.seed(key, `${start}Big room.`, tags);
    await publishContributions([{ key, tags, value: `${start}Dry and close.` }], { ...h.options, conflictsFile });
    writeFileSync(resolutionsFile, JSON.stringify({ resolutions: [{ key, field, decision: 'take_incoming', reason: 'newer' }] }));
    expect(await applyResolutions(conflictsFile, resolutionsFile, { ...h.options, publish: true })).toMatchObject({ applied: 1 });
    expect(h.stored.get(key)!.value).toContain('Dry and close.');
  });
});
