import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerKnowledgeTools, clearKnowledgeCache } from './knowledge.js';

type Handler = (args: Record<string, unknown>) => Promise<{ content: { text: string }[]; isError?: boolean }>;

function captureTools() {
  const tools: Record<string, Handler> = {};
  registerKnowledgeTools({
    tool: (name: string, _desc: string, _schema: unknown, handler: Handler) => { tools[name] = handler; },
  } as unknown as McpServer);
  return tools;
}

function rpc(payload: unknown) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: JSON.stringify(payload) }] } }));
}

const record = (key: string, tags: string[], value: string) =>
  `\n<!-- lorekit-record\nkey: ${key}\ntags: ${JSON.stringify(['plugin-knowledge', ...tags])}\n-->\n${value}\n`;

const CLA2A = record(
  'plugins::waves/cla-2a',
  ['category::compressor', 'fx::VST3: CLA-2A Mono (Waves)', 'fx::VST3: CLA-2A Stereo (Waves)', 'fx::CLA-2A'],
  '# CLA-2A\n\n## What it does\n\nModels an optical leveling amplifier.',
);
const Q1 = record('plugins::waves/q1', ['category::eq', 'fx::VST3: Q1 Mono (Waves)'], '# Q1\n\nOne band of EQ.');
const Q10 = record('plugins::waves/q10', ['category::eq', 'fx::VST3: Q10 Mono (Waves)'], '# Q10\n\nTen bands of EQ, unlike the optical CLA-2A.');

describe('plugin notes kept on this computer', () => {
  let dir: string;
  let tools: Record<string, Handler>;
  const fetchMock = vi.fn();
  const call = async (name: string, args: Record<string, unknown>) => {
    const res = await tools[name](args);
    return { isError: res.isError, text: res.content[0].text, body: res.isError ? undefined : JSON.parse(res.content[0].text) };
  };
  const keys = (rows: { key: string }[]) => rows.map((r) => r.key);

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'reaper-knowledge-'));
    clearKnowledgeCache();
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => rpc({ entries: [] }));
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('REAPER_MCP_LOREKIT_TOKEN', 'lk_ro_test');
    vi.stubEnv('REAPER_MCP_KNOWLEDGE_DIR', dir);
    tools = captureTools();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    rmSync(dir, { recursive: true, force: true });
  });

  it('answers as before when there is no folder or it is empty', async () => {
    expect((await call('list_builtin_knowledge', { kind: 'plugins' })).body).not.toHaveProperty('local');
    vi.stubEnv('REAPER_MCP_KNOWLEDGE_DIR', join(dir, 'missing'));
    expect((await call('list_builtin_knowledge', { kind: 'plugins' })).body).not.toHaveProperty('local');
    expect((await call('get_builtin_knowledge', { key: 'plugins::waves/cla-2a' })).body).not.toHaveProperty('local');
  });

  it('returns the local note beside the built-in record of the same plugin', async () => {
    writeFileSync(join(dir, 'waves.md'), CLA2A);
    fetchMock.mockImplementation(async () => rpc({ value: '# built-in CLA-2A' }));
    const { body } = await call('get_builtin_knowledge', { key: 'plugins::waves/cla-2a' });
    expect(body.record.value).toBe('# built-in CLA-2A');
    expect(body.local.value).toContain('optical leveling amplifier');
    expect(body.local.tags).toContain('layer::local');
  });

  it('lists local notes by category', async () => {
    writeFileSync(join(dir, 'waves.md'), CLA2A + Q1 + Q10);
    const { body } = await call('list_builtin_knowledge', { kind: 'plugins', tags: ['category::eq'] });
    expect(keys(body.local.entries)).toEqual(['plugins::waves/q1', 'plugins::waves/q10']);
    expect(body.local.entries[0].preview).toContain('One band');
  });

  it('finds the plugin by the name REAPER shows, in any channel version or short form, without near-namesakes', async () => {
    writeFileSync(join(dir, 'waves.md'), Q10 + CLA2A + Q1);
    for (const fx of ['VST3: CLA-2A Stereo (Waves)', 'cla-2a', 'VST: CLA-2A Mono (Waves)']) {
      expect(keys((await call('list_builtin_knowledge', { tags: [`fx::${fx}`] })).body.local.entries)).toEqual(['plugins::waves/cla-2a']);
    }
    expect(keys((await call('list_builtin_knowledge', { tags: ['fx::VST3: Q1 Mono (Waves)'] })).body.local.entries)).toEqual(['plugins::waves/q1']);
  });

  it('searches local notes in full, the plugin itself before notes that only mention it', async () => {
    writeFileSync(join(dir, 'waves.md'), Q10 + CLA2A + Q1);
    const { body } = await call('list_builtin_knowledge', { query: 'CLA-2A' });
    expect(keys(body.local.entries)).toEqual(['plugins::waves/cla-2a', 'plugins::waves/q10']);
    expect(body.local.entries[0].value).toContain('optical leveling');
    expect(keys((await call('list_builtin_knowledge', { query: 'VST3: CLA-2A Mono (Waves)' })).body.local.entries)[0]).toBe('plugins::waves/cla-2a');
  });

  it('sums up a large collection instead of returning it when nothing narrows the list', async () => {
    writeFileSync(join(dir, 'waves.md'), CLA2A + Q1 + Q10);
    const { body } = await call('list_builtin_knowledge', { kind: 'plugins', limit: 100 });
    expect(body.local).toMatchObject({ total: 3, categories: { compressor: 1, eq: 2 } });
    expect(body.local).not.toHaveProperty('entries');
  });

  it('keeps to the limit and says how many matched', async () => {
    writeFileSync(join(dir, 'waves.md'), CLA2A + Q1 + Q10);
    const { body } = await call('list_builtin_knowledge', { tags: ['category::eq'], limit: 1 });
    expect(body.local).toMatchObject({ total: 2, count: 1 });
  });

  it('leaves plugin notes out of a list of lessons', async () => {
    writeFileSync(join(dir, 'waves.md'), CLA2A);
    expect((await call('list_builtin_knowledge', { kind: 'lessons', query: 'CLA-2A' })).body).not.toHaveProperty('local');
  });

  it('still answers from local notes when the built-in layer cannot be reached', async () => {
    writeFileSync(join(dir, 'waves.md'), CLA2A);
    fetchMock.mockRejectedValue(new Error('offline'));
    const one = await call('get_builtin_knowledge', { key: 'plugins::waves/cla-2a' });
    expect(one.body.local.value).toContain('optical');
    expect(one.body.builtInError).toContain('offline');
    const many = await call('list_builtin_knowledge', { tags: ['category::compressor'] });
    expect(keys(many.body.local.entries)).toEqual(['plugins::waves/cla-2a']);
    expect(many.body.builtInError).toContain('offline');
    // Nothing local to offer: the error stays an error
    expect((await call('get_builtin_knowledge', { key: 'plugins::waves/q1' })).isError).toBe(true);
  });

  it('skips a broken record, keeps the rest and names the file', async () => {
    writeFileSync(join(dir, 'mixed.md'), `${record('plugins::Bad Key', [], '# x')}${Q1}\n<!-- lorekit-record\nkey: plugins::a/b\ntags: nope\n-->\n# b\n`);
    const { body } = await call('list_builtin_knowledge', { tags: ['category::eq'] });
    expect(keys(body.local.entries)).toEqual(['plugins::waves/q1']);
    expect(body.local.problems).toHaveLength(2);
    expect(body.local.problems[0]).toContain('mixed.md');
  });

  it('ignores files without records, such as a README, and reads Windows line endings', async () => {
    writeFileSync(join(dir, 'README.md'), '# My notes\n');
    writeFileSync(join(dir, 'a.md'), `\uFEFF${Q1.trimStart()}`.replace(/\n/g, '\r\n'));
    const { body } = await call('list_builtin_knowledge', { tags: ['category::eq'] });
    expect(keys(body.local.entries)).toEqual(['plugins::waves/q1']);
    expect(body.local).not.toHaveProperty('problems');
  });

  it('never passes a local note off as built-in', async () => {
    writeFileSync(join(dir, 'a.md'), record('plugins::waves/q1', ['category::eq', 'layer::built-in'], '# Q1'));
    const { body } = await call('list_builtin_knowledge', { tags: ['category::eq'] });
    expect(body.entries).toEqual([]);
    expect(body.local.entries[0].tags).toContain('layer::local');
    expect(body.local.entries[0].tags).not.toContain('layer::built-in');
  });

  it('picks up an edited file without a restart', async () => {
    writeFileSync(join(dir, 'a.md'), Q1);
    await call('get_builtin_knowledge', { key: 'plugins::waves/q1' });
    writeFileSync(join(dir, 'a.md'), Q1.replace('One band of EQ.', 'One band, edited by hand.'));
    expect((await call('get_builtin_knowledge', { key: 'plugins::waves/q1' })).body.local.value).toContain('edited by hand');
  });

  it('is not thrown by a folder named like a note', async () => {
    mkdirSync(join(dir, 'folder.md'));
    writeFileSync(join(dir, 'a.md'), Q1);
    const { body } = await call('list_builtin_knowledge', { tags: ['category::eq'] });
    expect(keys(body.local.entries)).toEqual(['plugins::waves/q1']);
  });

  const find = async (fx: string) => ({
    tag: keys((await call('list_builtin_knowledge', { tags: [`fx::${fx}`] })).body.local.entries),
    query: keys((await call('list_builtin_knowledge', { query: fx })).body.local.entries),
  });

  it('finds a note that only gives the short name, from the full name REAPER shows', async () => {
    writeFileSync(join(dir, 'a.md'), record('plugins::waves/cla-2a', ['fx::CLA-2A'], '# Waves CLA-2A') + record('plugins::fabfilter/pro-q-3', [], '# FabFilter Pro-Q 3'));
    for (const fx of ['VST3: CLA-2A Mono (Waves)', 'VST3: CLA-2A Mono/Stereo (Waves)']) {
      expect(await find(fx)).toEqual({ tag: ['plugins::waves/cla-2a'], query: ['plugins::waves/cla-2a'] });
    }
    expect(await find('VST3: Pro-Q 3 (FabFilter) (EQ)')).toEqual({ tag: ['plugins::fabfilter/pro-q-3'], query: ['plugins::fabfilter/pro-q-3'] });
  });

  it('never answers with another version of the plugin', async () => {
    writeFileSync(join(dir, 'a.md'), record('plugins::fabfilter/pro-c', ['fx::Pro-C'], '# Pro-C'));
    expect(await find('VST3: Pro-C 3 (FabFilter)')).toEqual({ tag: [], query: [] });
  });

  it('tells JSFX apart by the brackets in their names', async () => {
    writeFileSync(join(dir, 'a.md'), record('plugins::cockos/delay', ['fx::JS: Delay'], '# Delay'));
    expect((await find('JS: Delay (Floaty)')).tag).toEqual([]);
    expect((await find('JS: Delay')).tag).toEqual(['plugins::cockos/delay']);
  });

  it('never answers with another maker’s plugin of the same name', async () => {
    writeFileSync(join(dir, 'a.md'), record('plugins::acme/compressor', ['fx::VST3: Compressor (Acme)', 'fx::Compressor'], '# Compressor'));
    expect(await find('VST: Compressor (x86_64) (Waves)')).toEqual({ tag: [], query: [] });
    expect((await find('JS: Compressor')).tag).toEqual([]);
    expect((await find('VST: Compressor (x86_64) (Acme)')).tag).toEqual(['plugins::acme/compressor']);
  });

  it('matches names with channel counts, architecture and categories in brackets', async () => {
    writeFileSync(join(dir, 'a.md'), record('plugins::izotope/ozone-9', ['fx::VST: Ozone 9 (x86_64) (iZotope)'], '# Ozone 9')
      + record('plugins::native-instruments/kontakt-8', ['fx::VST3i: Kontakt 8 (Native Instruments) (64 out)'], '# Kontakt 8')
      + record('plugins::jsfx/channel-mapper', ['fx::JS: Channel mapper (18 out)'], '# Channel mapper'));
    expect((await find('VST3: Ozone 9 (iZotope) (Mastering)')).tag).toEqual(['plugins::izotope/ozone-9']);
    expect((await find('VSTi: Kontakt 8 (Native Instruments)')).tag).toEqual(['plugins::native-instruments/kontakt-8']);
    expect((await find('JS: Channel mapper (18 out)')).tag).toEqual(['plugins::jsfx/channel-mapper']);
  });

  it('keeps a failed built-in lookup an error when no local note answers either', async () => {
    writeFileSync(join(dir, 'a.md'), Q1);
    fetchMock.mockRejectedValue(new Error('offline'));
    expect((await call('list_builtin_knowledge', { query: 'Soothe2' })).isError).toBe(true);
  });

  it('names a note file that holds no record, and accepts a stray space after the header', async () => {
    writeFileSync(join(dir, 'loose.md'), '# CLA-2A\n\nNice on vocals.\n');
    writeFileSync(join(dir, 'a.md'), Q1.replace('lorekit-record\n', 'lorekit-record \n'));
    const { body } = await call('list_builtin_knowledge', { tags: ['category::eq'] });
    expect(keys(body.local.entries)).toEqual(['plugins::waves/q1']);
    expect(body.local.problems).toEqual([expect.stringContaining('loose.md')]);
  });

  it('keeps the answer small when a note is a whole manual', async () => {
    const manual = `# Big\n\n${'tape '.repeat(20_000)}`;
    writeFileSync(join(dir, 'a.md'), Array.from({ length: 10 }, (_, i) => record(`plugins::acme/big-${i}`, ['category::saturator'], manual)).join(''));
    const one = (await call('get_builtin_knowledge', { key: 'plugins::acme/big-1' })).body.local.value;
    expect(one.startsWith('# Big\n\ntape tape')).toBe(true);
    expect(one.length).toBeGreaterThan(20_000);
    expect(one.length).toBeLessThan(21_000);
    expect(one).toContain('cut: the record is over 20000 characters');
    expect((await call('list_builtin_knowledge', { query: 'tape', limit: 10 })).text.length).toBeLessThan(80_000);
  });
});
